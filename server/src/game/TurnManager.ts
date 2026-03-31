import { GAME_CONFIG, TURN_PHASE } from '@drawbattle/shared';
import type { GameState, TurnPhase } from '@drawbattle/shared';
import { ScoringEngine } from './ScoringEngine';
import { getWordOptions, generateHint, getInitialHint, clearRoomWords } from './WordBank';
import { roomManager } from './RoomManager';

interface ActiveGame {
  gameId: string;
  roomCode: string;
  currentRound: number;
  currentTurnIndex: number;
  totalRounds: number;
  drawTime: number;
  phase: TurnPhase;
  drawerId: string;
  currentWord: string;
  hint: string;
  turnOrder: string[];
  scoring: ScoringEngine;
  drawPhaseStartTime: number;
  timerId: NodeJS.Timeout | null;
  hintTimerId: NodeJS.Timeout | null;
  hintLevel: number;
}

type GameEventCallback = (roomCode: string, event: string, data: any) => void;

class TurnManager {
  private games = new Map<string, ActiveGame>();
  private eventCallback: GameEventCallback | null = null;

  onEvent(callback: GameEventCallback): void {
    this.eventCallback = callback;
  }

  private emit(roomCode: string, event: string, data: any): void {
    this.eventCallback?.(roomCode, event, data);
  }

  startGame(roomCode: string): GameState | null {
    const room = roomManager.getRoom(roomCode);
    if (!room) return null;

    const playerIds = Array.from(room.players.keys()).filter(
      (id) => room.players.get(id)!.isConnected
    );

    if (playerIds.length < GAME_CONFIG.MIN_PLAYERS) return null;

    roomManager.setRoomStatus(roomCode, 'IN_GAME');

    const game: ActiveGame = {
      gameId: `game_${Date.now()}`,
      roomCode,
      currentRound: 1,
      currentTurnIndex: 0,
      totalRounds: room.totalRounds,
      drawTime: room.drawTime,
      phase: TURN_PHASE.WORD_SELECTION,
      drawerId: playerIds[0],
      currentWord: '',
      hint: '',
      turnOrder: playerIds,
      scoring: new ScoringEngine(room.drawTime),
      drawPhaseStartTime: 0,
      timerId: null,
      hintTimerId: null,
      hintLevel: 0,
    };

    this.games.set(roomCode, game);

    const state = this.getGameState(roomCode)!;

    setTimeout(() => {
      this.beginWordSelection(roomCode);
    }, 500);

    return state;
  }

  private beginWordSelection(roomCode: string): void {
    const game = this.games.get(roomCode);
    if (!game) return;

    game.phase = TURN_PHASE.WORD_SELECTION;
    game.scoring.reset();
    game.hintLevel = 0;
    roomManager.setDrawer(roomCode, game.drawerId);
    roomManager.clearStrokes(roomCode);
    roomManager.resetGuessFlags(roomCode);

    const words = getWordOptions(roomCode, GAME_CONFIG.WORD_OPTIONS_COUNT);

    const drawerSocketId = roomManager.getPlayerSocketId(roomCode, game.drawerId);
    if (drawerSocketId) {
      this.emit(roomCode, 'word_options', { words, drawerSocketId });
    }

    this.emit(roomCode, 'turn_started', { gameState: this.getGameState(roomCode) });

    game.timerId = setTimeout(() => {
      if (game.phase === TURN_PHASE.WORD_SELECTION) {
        this.selectWord(roomCode, words[Math.floor(Math.random() * words.length)]);
      }
    }, GAME_CONFIG.WORD_SELECT_TIME * 1000);
  }

  selectWord(roomCode: string, word: string): boolean {
    const game = this.games.get(roomCode);
    if (!game || game.phase !== TURN_PHASE.WORD_SELECTION) return false;

    if (game.timerId) {
      clearTimeout(game.timerId);
      game.timerId = null;
    }

    game.currentWord = word.toLowerCase();
    game.hint = getInitialHint(word);
    game.phase = TURN_PHASE.DRAWING;
    game.drawPhaseStartTime = Date.now();

    const drawerSocketId = roomManager.getPlayerSocketId(roomCode, game.drawerId);
    this.emit(roomCode, 'word_selected', {
      wordLength: word.length,
      hint: game.hint,
      word: game.currentWord,
      drawerSocketId,
    });

    this.startDrawTimer(roomCode);
    // Keep hint stable for the whole turn (no progressive reveal).

    return true;
  }

  private startDrawTimer(roomCode: string): void {
    const game = this.games.get(roomCode);
    if (!game) return;

    let remaining = game.drawTime;

    game.timerId = setInterval(() => {
      remaining--;
      this.emit(roomCode, 'timer_update', { timeRemaining: remaining });

      if (remaining <= 0) {
        this.endTurn(roomCode);
      }
    }, 1000);
  }

  private startHintTimer(roomCode: string): void {
    const game = this.games.get(roomCode);
    if (!game) return;

    const hintInterval = game.drawTime * GAME_CONFIG.HINT_INTERVAL_PERCENT * 1000;

    game.hintTimerId = setInterval(() => {
      game.hintLevel++;
      const revealPercent = Math.min(game.hintLevel * GAME_CONFIG.HINT_INTERVAL_PERCENT, 0.6);
      game.hint = generateHint(game.currentWord, revealPercent);
      this.emit(roomCode, 'hint_revealed', { hint: game.hint });
    }, hintInterval);
  }

  handleGuess(roomCode: string, playerId: string, message: string): { isCorrect: boolean; points: number } {
    const game = this.games.get(roomCode);
    if (!game || game.phase !== TURN_PHASE.DRAWING) return { isCorrect: false, points: 0 };
    if (playerId === game.drawerId) return { isCorrect: false, points: 0 };
    if (game.scoring.hasGuessed(playerId)) return { isCorrect: false, points: 0 };

    const guess = message.trim().toLowerCase();
    const word = game.currentWord.toLowerCase();

    if (guess !== word) return { isCorrect: false, points: 0 };

    const elapsed = Date.now() - game.drawPhaseStartTime;
    const player = roomManager.getPlayer(roomCode, playerId);
    if (!player) return { isCorrect: false, points: 0 };

    const record = game.scoring.recordGuess(playerId, player.username, elapsed);
    roomManager.updatePlayerScore(roomCode, playerId, record.points);
    roomManager.updatePlayerScore(roomCode, game.drawerId, 100);
    roomManager.markCorrectGuess(roomCode, playerId);

    const allGuessers = roomManager.getConnectedPlayers(roomCode)
      .filter((p) => p.id !== game.drawerId);
    const allGuessed = allGuessers.every((p) => p.hasGuessedCorrectly);

    if (allGuessed) {
      setTimeout(() => this.endTurn(roomCode), 1500);
    }

    return { isCorrect: true, points: record.points };
  }

  endTurn(roomCode: string): void {
    const game = this.games.get(roomCode);
    if (!game) return;

    if (game.timerId) {
      clearInterval(game.timerId);
      game.timerId = null;
    }
    if (game.hintTimerId) {
      clearInterval(game.hintTimerId);
      game.hintTimerId = null;
    }

    game.phase = TURN_PHASE.TURN_RESULT;

    const drawer = roomManager.getPlayer(roomCode, game.drawerId);
    const result = {
      word: game.currentWord,
      drawerId: game.drawerId,
      drawerUsername: drawer?.username ?? 'Unknown',
      drawerPoints: game.scoring.getDrawerPoints(),
      guesses: game.scoring.getGuesses(),
    };

    this.emit(roomCode, 'turn_ended', {
      result,
      gameState: this.getGameState(roomCode),
    });

    setTimeout(() => this.advanceTurn(roomCode), 5000);
  }

  private advanceTurn(roomCode: string): void {
    const game = this.games.get(roomCode);
    if (!game) return;

    game.currentTurnIndex++;

    if (game.currentTurnIndex >= game.turnOrder.length) {
      game.currentTurnIndex = 0;
      game.currentRound++;

      if (game.currentRound > game.totalRounds) {
        this.endGame(roomCode);
        return;
      }

      this.emit(roomCode, 'round_ended', {
        round: game.currentRound - 1,
        gameState: this.getGameState(roomCode),
      });
    }

    let nextDrawerId = game.turnOrder[game.currentTurnIndex];
    let nextPlayer = roomManager.getPlayer(roomCode, nextDrawerId);

    let attempts = 0;
    while (nextPlayer && !nextPlayer.isConnected && attempts < game.turnOrder.length) {
      game.currentTurnIndex = (game.currentTurnIndex + 1) % game.turnOrder.length;
      nextDrawerId = game.turnOrder[game.currentTurnIndex];
      nextPlayer = roomManager.getPlayer(roomCode, nextDrawerId);
      attempts++;
    }

    if (!nextPlayer || !nextPlayer.isConnected) {
      this.endGame(roomCode);
      return;
    }

    game.drawerId = nextDrawerId;
    this.beginWordSelection(roomCode);
  }

  private endGame(roomCode: string): void {
    const game = this.games.get(roomCode);
    if (!game) return;

    if (game.timerId) clearInterval(game.timerId);
    if (game.hintTimerId) clearInterval(game.hintTimerId);

    game.phase = TURN_PHASE.GAME_END;
    roomManager.setRoomStatus(roomCode, 'FINISHED');

    const players = roomManager.getAllPlayers(roomCode);
    const sorted = [...players].sort((a, b) => b.score - a.score);
    const winner = sorted[0];

    this.emit(roomCode, 'game_ended', {
      result: {
        players: roomManager.toPlayerInfoList(roomManager.getRoom(roomCode)!),
        winnerId: winner?.id ?? '',
        winnerUsername: winner?.username ?? 'Nobody',
      },
    });

    clearRoomWords(roomCode);
    this.games.delete(roomCode);
  }

  getGameState(roomCode: string): GameState | null {
    const game = this.games.get(roomCode);
    if (!game) return null;

    const room = roomManager.getRoom(roomCode);
    if (!room) return null;

    const drawer = roomManager.getPlayer(roomCode, game.drawerId);

    return {
      gameId: game.gameId,
      roomCode,
      currentRound: game.currentRound,
      totalRounds: game.totalRounds,
      currentTurn: game.currentTurnIndex + 1,
      phase: game.phase,
      drawerId: game.drawerId,
      drawerUsername: drawer?.username ?? '',
      wordLength: game.currentWord.length,
      hint: game.hint,
      timeRemaining: game.drawTime,
      players: roomManager.toPlayerInfoList(room),
    };
  }

  isDrawer(roomCode: string, playerId: string): boolean {
    const game = this.games.get(roomCode);
    return game?.drawerId === playerId;
  }

  getCurrentWord(roomCode: string): string {
    return this.games.get(roomCode)?.currentWord ?? '';
  }

  getPhase(roomCode: string): TurnPhase | undefined {
    return this.games.get(roomCode)?.phase;
  }

  isGameActive(roomCode: string): boolean {
    return this.games.has(roomCode);
  }

  handleDrawerDisconnect(roomCode: string): void {
    const game = this.games.get(roomCode);
    if (!game) return;

    if (game.phase === TURN_PHASE.DRAWING || game.phase === TURN_PHASE.WORD_SELECTION) {
      this.endTurn(roomCode);
    }
  }
}

export const turnManager = new TurnManager();
