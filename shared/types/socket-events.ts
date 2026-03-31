import type {
  PlayerInfo,
  RoomInfo,
  GameState,
  DrawingStroke,
  ChatMessage,
  TurnResult,
  FinalResult,
} from './game';

export interface ClientToServerEvents {
  create_room: (data: { username: string }) => void;
  join_room: (data: { username: string; roomCode: string }) => void;
  leave_room: () => void;
  start_game: () => void;
  select_word: (data: { word: string }) => void;
  drawing_data: (data: DrawingStroke) => void;
  drawing_point: (data: { strokeId: string; point: { x: number; y: number } }) => void;
  canvas_clear: () => void;
  canvas_undo: () => void;
  chat_message: (data: { message: string }) => void;
  request_reconnect: (data: { roomCode: string; playerId: string }) => void;
}

export interface ServerToClientEvents {
  room_created: (data: { roomCode: string; playerId: string; room: RoomInfo }) => void;
  room_joined: (data: { playerId: string; room: RoomInfo }) => void;
  player_joined: (data: { player: PlayerInfo }) => void;
  player_left: (data: { playerId: string; username: string }) => void;
  player_reconnected: (data: { playerId: string; username: string }) => void;

  game_started: (data: { gameState: GameState }) => void;
  turn_started: (data: { gameState: GameState }) => void;
  word_options: (data: { words: string[] }) => void;
  word_selected: (data: { wordLength: number; hint: string; word?: string }) => void;

  drawing_data: (data: DrawingStroke) => void;
  drawing_point: (data: { strokeId: string; point: { x: number; y: number } }) => void;
  canvas_cleared: () => void;
  canvas_undone: (data: { strokes: DrawingStroke[] }) => void;

  chat_message: (data: ChatMessage) => void;
  correct_guess: (data: { playerId: string; username: string; points: number }) => void;
  hint_revealed: (data: { hint: string }) => void;
  timer_update: (data: { timeRemaining: number }) => void;

  turn_ended: (data: { result: TurnResult; gameState: GameState }) => void;
  round_ended: (data: { round: number; gameState: GameState }) => void;
  game_ended: (data: { result: FinalResult }) => void;

  reconnect_state: (data: { gameState: GameState | null; room: RoomInfo; strokes: DrawingStroke[] }) => void;
  error: (data: { message: string; code: string }) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  playerId: string;
  username: string;
  roomCode: string;
}
