import type { Server, Socket } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData } from '@drawbattle/shared';
import { TURN_PHASE } from '@drawbattle/shared';
import { roomManager } from '../../game/RoomManager';
import { turnManager } from '../../game/TurnManager';

type IOServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
type IOSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

export function registerDrawingHandlers(io: IOServer, socket: IOSocket): void {
  socket.on('drawing_data', (stroke) => {
    const { roomCode, playerId } = socket.data;
    if (!roomCode || !playerId) return;

    if (!turnManager.isDrawer(roomCode, playerId)) return;
    if (turnManager.getPhase(roomCode) !== TURN_PHASE.DRAWING) return;

    roomManager.addStroke(roomCode, stroke);
    socket.to(roomCode).emit('drawing_data', stroke);
  });

  socket.on('drawing_point', (data) => {
    const { roomCode, playerId } = socket.data;
    if (!roomCode || !playerId) return;

    if (!turnManager.isDrawer(roomCode, playerId)) return;
    if (turnManager.getPhase(roomCode) !== TURN_PHASE.DRAWING) return;

    socket.to(roomCode).emit('drawing_point', data);
  });

  socket.on('canvas_clear', () => {
    const { roomCode, playerId } = socket.data;
    if (!roomCode || !playerId) return;

    if (!turnManager.isDrawer(roomCode, playerId)) return;

    roomManager.clearStrokes(roomCode);
    socket.to(roomCode).emit('canvas_cleared');
  });

  socket.on('canvas_undo', () => {
    const { roomCode, playerId } = socket.data;
    if (!roomCode || !playerId) return;

    if (!turnManager.isDrawer(roomCode, playerId)) return;

    const strokes = roomManager.undoStroke(roomCode);
    socket.to(roomCode).emit('canvas_undone', { strokes });
  });
}
