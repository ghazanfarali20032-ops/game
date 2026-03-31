import type { ROOM_STATUS, GAME_STATUS, TURN_PHASE } from '../constants/game';

export type RoomStatus = (typeof ROOM_STATUS)[keyof typeof ROOM_STATUS];
export type GameStatus = (typeof GAME_STATUS)[keyof typeof GAME_STATUS];
export type TurnPhase = (typeof TURN_PHASE)[keyof typeof TURN_PHASE];

export interface PlayerInfo {
  id: string;
  username: string;
  score: number;
  isHost: boolean;
  isConnected: boolean;
  isDrawing: boolean;
  hasGuessedCorrectly: boolean;
}

export interface RoomInfo {
  code: string;
  status: RoomStatus;
  hostId: string;
  players: PlayerInfo[];
  maxPlayers: number;
  totalRounds: number;
  drawTime: number;
}

export interface GameState {
  gameId: string;
  roomCode: string;
  currentRound: number;
  totalRounds: number;
  currentTurn: number;
  phase: TurnPhase;
  drawerId: string;
  drawerUsername: string;
  wordLength: number;
  hint: string;
  timeRemaining: number;
  players: PlayerInfo[];
}

export interface TurnResult {
  word: string;
  drawerId: string;
  drawerUsername: string;
  drawerPoints: number;
  guesses: GuessResult[];
}

export interface GuessResult {
  playerId: string;
  username: string;
  points: number;
  timeMs: number;
}

export interface FinalResult {
  players: PlayerInfo[];
  winnerId: string;
  winnerUsername: string;
}

export interface DrawingStroke {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
  tool: 'pen' | 'eraser';
}

export interface DrawingPoint {
  x: number;
  y: number;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  username: string;
  message: string;
  isCorrectGuess: boolean;
  isSystemMessage: boolean;
  timestamp: number;
}
