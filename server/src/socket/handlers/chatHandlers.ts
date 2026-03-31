import { v4 as uuidv4 } from 'uuid';
import type { Server, Socket } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData, ChatMessage } from '@drawbattle/shared';
import { GAME_CONFIG } from '@drawbattle/shared';
import { turnManager } from '../../game/TurnManager';

type IOServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
type IOSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

export function registerChatHandlers(io: IOServer, socket: IOSocket): void {
  socket.on('chat_message', ({ message }) => {
    const { roomCode, playerId, username } = socket.data;
    if (!roomCode || !playerId || !username) return;

    const sanitized = message.trim().slice(0, GAME_CONFIG.MAX_CHAT_LENGTH);
    if (sanitized.length === 0) return;

    if (turnManager.isGameActive(roomCode)) {
      if (turnManager.isDrawer(roomCode, playerId)) {
        return;
      }

      const { isCorrect, points } = turnManager.handleGuess(roomCode, playerId, sanitized);

      if (isCorrect) {
        io.to(roomCode).emit('correct_guess', {
          playerId,
          username,
          points,
        });

        const systemMsg: ChatMessage = {
          id: uuidv4(),
          playerId,
          username,
          message: `${username} guessed the word!`,
          isCorrectGuess: true,
          isSystemMessage: true,
          timestamp: Date.now(),
        };
        io.to(roomCode).emit('chat_message', systemMsg);
        return;
      }

      const currentWord = turnManager.getCurrentWord(roomCode);
      if (currentWord && isCloseGuess(sanitized, currentWord)) {
        const closeMsg: ChatMessage = {
          id: uuidv4(),
          playerId,
          username,
          message: `${username} is close!`,
          isCorrectGuess: false,
          isSystemMessage: true,
          timestamp: Date.now(),
        };
        socket.emit('chat_message', closeMsg);
      }
    }

    const chatMsg: ChatMessage = {
      id: uuidv4(),
      playerId,
      username,
      message: sanitized,
      isCorrectGuess: false,
      isSystemMessage: false,
      timestamp: Date.now(),
    };
    io.to(roomCode).emit('chat_message', chatMsg);
  });
}

function isCloseGuess(guess: string, word: string): boolean {
  const g = guess.toLowerCase();
  const w = word.toLowerCase();

  if (g.length < 3 || w.length < 3) return false;
  if (Math.abs(g.length - w.length) > 2) return false;

  const distance = levenshtein(g, w);
  return distance === 1 || distance === 2;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }

  return dp[m][n];
}
