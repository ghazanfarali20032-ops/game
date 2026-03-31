import type { Server, Socket } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData } from '@drawbattle/shared';
import { roomManager } from '../../game/RoomManager';

type IOServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
type IOSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

export function registerRoomHandlers(io: IOServer, socket: IOSocket): void {
  socket.on('create_room', ({ username }) => {
    try {
      if (!username || username.trim().length === 0) {
        socket.emit('error', { message: 'Username is required', code: 'INVALID_USERNAME' });
        return;
      }

      const { room, playerId } = roomManager.createRoom(socket.id, username.trim());

      socket.data.playerId = playerId;
      socket.data.username = username.trim();
      socket.data.roomCode = room.code;
      socket.join(room.code);

      socket.emit('room_created', {
        roomCode: room.code,
        playerId,
        room: roomManager.toRoomInfo(room),
      });
    } catch (err: any) {
      socket.emit('error', { message: err.message, code: 'CREATE_ROOM_ERROR' });
    }
  });

  socket.on('join_room', ({ username, roomCode }) => {
    try {
      if (!username || username.trim().length === 0) {
        socket.emit('error', { message: 'Username is required', code: 'INVALID_USERNAME' });
        return;
      }
      if (!roomCode || roomCode.trim().length === 0) {
        socket.emit('error', { message: 'Room code is required', code: 'INVALID_ROOM_CODE' });
        return;
      }

      const code = roomCode.trim().toUpperCase();
      const { room, playerId } = roomManager.joinRoom(socket.id, username.trim(), code);

      socket.data.playerId = playerId;
      socket.data.username = username.trim();
      socket.data.roomCode = code;
      socket.join(code);

      socket.emit('room_joined', {
        playerId,
        room: roomManager.toRoomInfo(room),
      });

      socket.to(code).emit('player_joined', {
        player: {
          id: playerId,
          username: username.trim(),
          score: 0,
          isHost: false,
          isConnected: true,
          isDrawing: false,
          hasGuessedCorrectly: false,
        },
      });
    } catch (err: any) {
      socket.emit('error', { message: err.message, code: 'JOIN_ROOM_ERROR' });
    }
  });

  socket.on('leave_room', () => {
    handleLeave(io, socket);
  });
}

export function handleLeave(io: IOServer, socket: IOSocket): void {
  const result = roomManager.handleDisconnect(socket.id);
  if (!result) return;

  const { roomCode, playerId, username, roomEmpty } = result;

  socket.leave(roomCode);

  if (!roomEmpty) {
    io.to(roomCode).emit('player_left', { playerId, username });
  }
}
