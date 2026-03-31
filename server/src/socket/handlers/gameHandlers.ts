import type { Server, Socket } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData } from '@drawbattle/shared';
import { GAME_CONFIG } from '@drawbattle/shared';
import { roomManager } from '../../game/RoomManager';
import { turnManager } from '../../game/TurnManager';

type IOServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
type IOSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

export function registerGameHandlers(io: IOServer, socket: IOSocket): void {
  socket.on('start_game', () => {
    const { playerId, roomCode } = socket.data;
    if (!roomCode || !playerId) return;

    const room = roomManager.getRoom(roomCode);
    if (!room) {
      socket.emit('error', { message: 'Room not found', code: 'ROOM_NOT_FOUND' });
      return;
    }

    if (room.hostId !== playerId) {
      socket.emit('error', { message: 'Only the host can start the game', code: 'NOT_HOST' });
      return;
    }

    const connectedPlayers = roomManager.getConnectedPlayers(roomCode);
    if (connectedPlayers.length < GAME_CONFIG.MIN_PLAYERS) {
      socket.emit('error', {
        message: `Need at least ${GAME_CONFIG.MIN_PLAYERS} players to start`,
        code: 'NOT_ENOUGH_PLAYERS',
      });
      return;
    }

    const gameState = turnManager.startGame(roomCode);
    if (!gameState) {
      socket.emit('error', { message: 'Failed to start game', code: 'GAME_START_FAILED' });
      return;
    }

    io.to(roomCode).emit('game_started', { gameState });
  });

  socket.on('select_word', ({ word }) => {
    const { roomCode, playerId } = socket.data;
    if (!roomCode || !playerId) return;

    if (!turnManager.isDrawer(roomCode, playerId)) {
      socket.emit('error', { message: 'You are not the drawer', code: 'NOT_DRAWER' });
      return;
    }

    turnManager.selectWord(roomCode, word);
  });

  socket.on('request_reconnect', ({ roomCode, playerId: reconnectPlayerId }) => {
    const room = roomManager.handleReconnect(socket.id, roomCode, reconnectPlayerId);
    if (!room) {
      socket.emit('error', { message: 'Could not reconnect', code: 'RECONNECT_FAILED' });
      return;
    }

    socket.data.playerId = reconnectPlayerId;
    socket.data.roomCode = roomCode;
    const player = roomManager.getPlayer(roomCode, reconnectPlayerId);
    if (player) socket.data.username = player.username;

    socket.join(roomCode);

    const gameState = turnManager.getGameState(roomCode);
    const strokes = roomManager.getStrokes(roomCode);

    socket.emit('reconnect_state', {
      gameState,
      room: roomManager.toRoomInfo(room),
      strokes,
    });

    socket.to(roomCode).emit('player_reconnected', {
      playerId: reconnectPlayerId,
      username: player?.username ?? '',
    });
  });
}

export function setupGameEvents(io: IOServer): void {
  turnManager.onEvent((roomCode, event, data) => {
    switch (event) {
      case 'word_options': {
        const { words, drawerSocketId } = data;
        io.to(drawerSocketId).emit('word_options', { words });
        break;
      }
      case 'turn_started':
        io.to(roomCode).emit('turn_started', data);
        break;
      case 'word_selected': {
        const { word, drawerSocketId: dSock, ...publicData } = data;
        io.to(roomCode).emit('word_selected', publicData);
        if (dSock) {
          io.to(dSock).emit('word_selected', { ...publicData, word });
        }
        break;
      }
      case 'timer_update':
        io.to(roomCode).emit('timer_update', data);
        break;
      case 'hint_revealed':
        io.to(roomCode).emit('hint_revealed', data);
        break;
      case 'turn_ended':
        io.to(roomCode).emit('turn_ended', data);
        break;
      case 'round_ended':
        io.to(roomCode).emit('round_ended', data);
        break;
      case 'game_ended':
        io.to(roomCode).emit('game_ended', data);
        break;
    }
  });
}
