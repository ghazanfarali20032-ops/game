import { create } from 'zustand';
import type {
  PlayerInfo,
  RoomInfo,
  GameState,
  ChatMessage,
  DrawingStroke,
  TurnResult,
  FinalResult,
  TurnPhase,
} from '@drawbattle/shared';

type Screen = 'username' | 'home' | 'create' | 'join' | 'lobby' | 'game' | 'results';

interface GameStore {
  screen: Screen;
  room: RoomInfo | null;
  gameState: GameState | null;
  messages: ChatMessage[];
  strokes: DrawingStroke[];
  wordOptions: string[];
  currentWord: string;
  turnResult: TurnResult | null;
  finalResult: FinalResult | null;
  roundStartInfo: { round: number } | null;
  roundEndInfo: { round: number } | null;
  error: string | null;
  isConnected: boolean;

  setScreen: (screen: Screen) => void;
  setRoom: (room: RoomInfo | null) => void;
  setGameState: (state: GameState | null) => void;
  addMessage: (msg: ChatMessage) => void;
  clearMessages: () => void;
  setStrokes: (strokes: DrawingStroke[]) => void;
  addStroke: (stroke: DrawingStroke) => void;
  clearStrokes: () => void;
  removeLastStroke: () => void;
  setWordOptions: (words: string[]) => void;
  clearWordOptions: () => void;
  setCurrentWord: (word: string) => void;
  setTurnResult: (result: TurnResult | null) => void;
  setFinalResult: (result: FinalResult | null) => void;
  setRoundStartInfo: (info: { round: number } | null) => void;
  setRoundEndInfo: (info: { round: number } | null) => void;
  setError: (error: string | null) => void;
  setConnected: (connected: boolean) => void;

  updatePlayer: (playerId: string, updates: Partial<PlayerInfo>) => void;
  addPlayer: (player: PlayerInfo) => void;
  removePlayer: (playerId: string) => void;
  updateTimeRemaining: (time: number) => void;
  updateHint: (hint: string) => void;
  updatePhase: (phase: TurnPhase) => void;
  markPlayerCorrect: (playerId: string) => void;

  reset: () => void;
}

const initialState = {
  screen: 'username' as Screen,
  room: null,
  gameState: null,
  messages: [],
  strokes: [],
  wordOptions: [],
  currentWord: '',
  turnResult: null,
  finalResult: null,
  roundStartInfo: null,
  roundEndInfo: null,
  error: null,
  isConnected: false,
};

export const useGameStore = create<GameStore>()((set) => ({
  ...initialState,

  setScreen: (screen) => set({ screen }),
  setRoom: (room) => set({ room }),
  setGameState: (gameState) => set({ gameState }),
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  clearMessages: () => set({ messages: [] }),
  setStrokes: (strokes) => set({ strokes }),
  addStroke: (stroke) => set((s) => ({ strokes: [...s.strokes, stroke] })),
  clearStrokes: () => set({ strokes: [] }),
  removeLastStroke: () => set((s) => ({ strokes: s.strokes.slice(0, -1) })),
  setWordOptions: (words) => set({ wordOptions: words }),
  clearWordOptions: () => set({ wordOptions: [] }),
  setCurrentWord: (currentWord) => set({ currentWord }),
  setTurnResult: (result) => set({ turnResult: result }),
  setFinalResult: (result) => set({ finalResult: result }),
  setRoundStartInfo: (roundStartInfo) => set({ roundStartInfo }),
  setRoundEndInfo: (roundEndInfo) => set({ roundEndInfo }),
  setError: (error) => set({ error }),
  setConnected: (isConnected) => set({ isConnected }),

  updatePlayer: (playerId, updates) =>
    set((s) => {
      if (!s.room) return s;
      return {
        room: {
          ...s.room,
          players: s.room.players.map((p) => (p.id === playerId ? { ...p, ...updates } : p)),
        },
      };
    }),

  addPlayer: (player) =>
    set((s) => {
      if (!s.room) return s;
      const exists = s.room.players.some((p) => p.id === player.id);
      if (exists) return s;
      return {
        room: { ...s.room, players: [...s.room.players, player] },
      };
    }),

  removePlayer: (playerId) =>
    set((s) => {
      if (!s.room) return s;
      return {
        room: {
          ...s.room,
          players: s.room.players.filter((p) => p.id !== playerId),
        },
      };
    }),

  updateTimeRemaining: (time) =>
    set((s) => {
      if (!s.gameState) return s;
      return { gameState: { ...s.gameState, timeRemaining: time } };
    }),

  updateHint: (hint) =>
    set((s) => {
      if (!s.gameState) return s;
      return { gameState: { ...s.gameState, hint } };
    }),

  updatePhase: (phase) =>
    set((s) => {
      if (!s.gameState) return s;
      return { gameState: { ...s.gameState, phase } };
    }),

  markPlayerCorrect: (playerId) =>
    set((s) => {
      if (!s.gameState) return s;
      return {
        gameState: {
          ...s.gameState,
          players: s.gameState.players.map((p) =>
            p.id === playerId ? { ...p, hasGuessedCorrectly: true } : p
          ),
        },
      };
    }),

  reset: () => set(initialState),
}));
