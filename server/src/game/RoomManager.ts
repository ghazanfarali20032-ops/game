import { v4 as uuidv4 } from 'uuid';
import { generateRoomCode } from '../utils/generateCode';
import type { PlayerInfo, RoomInfo, DrawingStroke } from '@drawbattle/shared';
import { GAME_CONFIG } from '@drawbattle/shared';

interface InternalPlayer {
  id: string;
  socketId: string;
  username: string;
  score: number;
  isHost: boolean;
  isConnected: boolean;
  isDrawing: boolean;
  hasGuessedCorrectly: boolean;
  disconnectedAt: number | null;
}

interface InternalRoom {
  code: string;
  status: 'WAITING' | 'IN_GAME' | 'FINISHED';
  hostId: string;
  players: Map<string, InternalPlayer>;
  maxPlayers: number;
  totalRounds: number;
  drawTime: number;
  createdAt: number;
  currentStrokes: DrawingStroke[];
}

class RoomManager {
  private rooms = new Map<string, InternalRoom>();
  private socketToPlayer = new Map<string, { roomCode: string; playerId: string }>();
  private reconnectTimers = new Map<string, NodeJS.Timeout>();

  createRoom(socketId: string, username: string): { room: InternalRoom; playerId: string } {
    let code: string;
    do {
      code = generateRoomCode();
    } while (this.rooms.has(code));

    const playerId = uuidv4();
    const player: InternalPlayer = {
      id: playerId,
      socketId,
      username,
      score: 0,
      isHost: true,
      isConnected: true,
      isDrawing: false,
      hasGuessedCorrectly: false,
      disconnectedAt: null,
    };

    const room: InternalRoom = {
      code,
      status: 'WAITING',
      hostId: playerId,
      players: new Map([[playerId, player]]),
      maxPlayers: GAME_CONFIG.MAX_PLAYERS,
      totalRounds: GAME_CONFIG.TOTAL_ROUNDS,
      drawTime: GAME_CONFIG.DEFAULT_DRAW_TIME,
      createdAt: Date.now(),
      currentStrokes: [],
    };

    this.rooms.set(code, room);
    this.socketToPlayer.set(socketId, { roomCode: code, playerId });
    return { room, playerId };
  }

  joinRoom(socketId: string, username: string, roomCode: string): { room: InternalRoom; playerId: string } {
    const room = this.rooms.get(roomCode);
    if (!room) throw new Error('Room not found');
    if (room.status !== 'WAITING') throw new Error('Game already in progress');
    if (room.players.size >= room.maxPlayers) throw new Error('Room is full');

    const existing = Array.from(room.players.values());
    if (existing.some((p) => p.username.toLowerCase() === username.toLowerCase() && p.isConnected)) {
      throw new Error('Username already taken in this room');
    }

    const playerId = uuidv4();
    const player: InternalPlayer = {
      id: playerId,
      socketId,
      username,
      score: 0,
      isHost: false,
      isConnected: true,
      isDrawing: false,
      hasGuessedCorrectly: false,
      disconnectedAt: null,
    };

    room.players.set(playerId, player);
    this.socketToPlayer.set(socketId, { roomCode, playerId });
    return { room, playerId };
  }

  handleDisconnect(socketId: string): { roomCode: string; playerId: string; username: string; roomEmpty: boolean } | null {
    const mapping = this.socketToPlayer.get(socketId);
    if (!mapping) return null;

    const { roomCode, playerId } = mapping;
    const room = this.rooms.get(roomCode);
    if (!room) return null;

    const player = room.players.get(playerId);
    if (!player) return null;

    this.socketToPlayer.delete(socketId);

    if (room.status === 'WAITING') {
      room.players.delete(playerId);

      if (room.players.size === 0) {
        this.rooms.delete(roomCode);
        return { roomCode, playerId, username: player.username, roomEmpty: true };
      }

      if (player.isHost) {
        const next = room.players.values().next().value!;
        next.isHost = true;
        room.hostId = next.id;
      }

      return { roomCode, playerId, username: player.username, roomEmpty: false };
    }

    player.isConnected = false;
    player.disconnectedAt = Date.now();

    const timer = setTimeout(() => {
      this.removePlayer(roomCode, playerId);
    }, GAME_CONFIG.RECONNECT_TIMEOUT);
    this.reconnectTimers.set(playerId, timer);

    const allDisconnected = Array.from(room.players.values()).every((p) => !p.isConnected);
    if (allDisconnected) {
      this.rooms.delete(roomCode);
      return { roomCode, playerId, username: player.username, roomEmpty: true };
    }

    return { roomCode, playerId, username: player.username, roomEmpty: false };
  }

  handleReconnect(socketId: string, roomCode: string, playerId: string): InternalRoom | null {
    const room = this.rooms.get(roomCode);
    if (!room) return null;

    const player = room.players.get(playerId);
    if (!player) return null;

    const timer = this.reconnectTimers.get(playerId);
    if (timer) {
      clearTimeout(timer);
      this.reconnectTimers.delete(playerId);
    }

    player.isConnected = true;
    player.socketId = socketId;
    player.disconnectedAt = null;

    this.socketToPlayer.set(socketId, { roomCode, playerId });
    return room;
  }

  private removePlayer(roomCode: string, playerId: string): void {
    const room = this.rooms.get(roomCode);
    if (!room) return;
    room.players.delete(playerId);
    this.reconnectTimers.delete(playerId);

    if (room.players.size === 0) {
      this.rooms.delete(roomCode);
    }
  }

  getRoom(roomCode: string): InternalRoom | undefined {
    return this.rooms.get(roomCode);
  }

  getPlayerBySocket(socketId: string): { roomCode: string; playerId: string } | undefined {
    return this.socketToPlayer.get(socketId);
  }

  getPlayer(roomCode: string, playerId: string): InternalPlayer | undefined {
    return this.rooms.get(roomCode)?.players.get(playerId);
  }

  getConnectedPlayers(roomCode: string): InternalPlayer[] {
    const room = this.rooms.get(roomCode);
    if (!room) return [];
    return Array.from(room.players.values()).filter((p) => p.isConnected);
  }

  getAllPlayers(roomCode: string): InternalPlayer[] {
    const room = this.rooms.get(roomCode);
    if (!room) return [];
    return Array.from(room.players.values());
  }

  getPlayerSocketId(roomCode: string, playerId: string): string | undefined {
    return this.rooms.get(roomCode)?.players.get(playerId)?.socketId;
  }

  setRoomStatus(roomCode: string, status: InternalRoom['status']): void {
    const room = this.rooms.get(roomCode);
    if (room) room.status = status;
  }

  updatePlayerScore(roomCode: string, playerId: string, points: number): void {
    const player = this.getPlayer(roomCode, playerId);
    if (player) player.score += points;
  }

  setDrawer(roomCode: string, playerId: string): void {
    const room = this.rooms.get(roomCode);
    if (!room) return;
    room.players.forEach((p) => {
      p.isDrawing = p.id === playerId;
      p.hasGuessedCorrectly = false;
    });
  }

  resetGuessFlags(roomCode: string): void {
    const room = this.rooms.get(roomCode);
    if (!room) return;
    room.players.forEach((p) => {
      p.hasGuessedCorrectly = false;
    });
  }

  markCorrectGuess(roomCode: string, playerId: string): void {
    const player = this.getPlayer(roomCode, playerId);
    if (player) player.hasGuessedCorrectly = true;
  }

  addStroke(roomCode: string, stroke: DrawingStroke): void {
    const room = this.rooms.get(roomCode);
    if (room) room.currentStrokes.push(stroke);
  }

  undoStroke(roomCode: string): DrawingStroke[] {
    const room = this.rooms.get(roomCode);
    if (room) {
      room.currentStrokes.pop();
      return [...room.currentStrokes];
    }
    return [];
  }

  clearStrokes(roomCode: string): void {
    const room = this.rooms.get(roomCode);
    if (room) room.currentStrokes = [];
  }

  getStrokes(roomCode: string): DrawingStroke[] {
    return this.rooms.get(roomCode)?.currentStrokes ?? [];
  }

  toRoomInfo(room: InternalRoom): RoomInfo {
    return {
      code: room.code,
      status: room.status,
      hostId: room.hostId,
      players: this.toPlayerInfoList(room),
      maxPlayers: room.maxPlayers,
      totalRounds: room.totalRounds,
      drawTime: room.drawTime,
    };
  }

  toPlayerInfoList(room: InternalRoom): PlayerInfo[] {
    return Array.from(room.players.values()).map((p) => ({
      id: p.id,
      username: p.username,
      score: p.score,
      isHost: p.isHost,
      isConnected: p.isConnected,
      isDrawing: p.isDrawing,
      hasGuessedCorrectly: p.hasGuessedCorrectly,
    }));
  }

  deleteRoom(roomCode: string): void {
    const room = this.rooms.get(roomCode);
    if (room) {
      room.players.forEach((_, pid) => {
        const timer = this.reconnectTimers.get(pid);
        if (timer) clearTimeout(timer);
        this.reconnectTimers.delete(pid);
      });
    }
    this.rooms.delete(roomCode);
  }
}

export const roomManager = new RoomManager();
