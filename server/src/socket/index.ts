import { Server as HTTPServer } from 'http';
import { Server } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData } from '@drawbattle/shared';
import { config } from '../config';
import { registerRoomHandlers, handleLeave } from './handlers/roomHandlers';
import { registerGameHandlers, setupGameEvents } from './handlers/gameHandlers';
import { registerDrawingHandlers } from './handlers/drawingHandlers';
import { registerChatHandlers } from './handlers/chatHandlers';
import { roomManager } from '../game/RoomManager';
import { turnManager } from '../game/TurnManager';

export function createSocketServer(httpServer: HTTPServer) {
  const io = new Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(httpServer, {
    cors: {
      origin: config.clientUrl,
      methods: ['GET', 'POST'],
    },
    pingInterval: 10000,
    pingTimeout: 20000,
  });

  setupGameEvents(io);

  io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    registerRoomHandlers(io, socket);
    registerGameHandlers(io, socket);
    registerDrawingHandlers(io, socket);
    registerChatHandlers(io, socket);

    socket.on('disconnect', (reason) => {
      console.log(`[Socket] Disconnected: ${socket.id} (${reason})`);
      const result = roomManager.handleDisconnect(socket.id);
      if (!result) return;

      const { roomCode, playerId, username, roomEmpty } = result;

      if (!roomEmpty) {
        io.to(roomCode).emit('player_left', { playerId, username });

        if (turnManager.isDrawer(roomCode, playerId)) {
          turnManager.handleDrawerDisconnect(roomCode);
        }
      }
    });
  });

  return io;
}
