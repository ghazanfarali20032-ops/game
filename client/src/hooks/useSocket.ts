'use client';

import { useEffect, useRef, useCallback } from 'react';
import { connectSocket, getSocket } from '@/lib/socket';
import { useGameStore } from '@/stores/gameStore';
import { useUserStore } from '@/stores/userStore';
import type { GameSocket } from '@/lib/socket';

export function useSocket() {
  const socketRef = useRef<GameSocket | null>(null);
  const store = useGameStore();
  const { setPlayerId } = useUserStore();

  useEffect(() => {
    const socket = connectSocket();
    socketRef.current = socket;

    socket.on('connect', () => {
      store.setConnected(true);
      store.setError(null);
    });

    socket.on('disconnect', () => {
      store.setConnected(false);
    });

    socket.on('error', ({ message }) => {
      store.setError(message);
    });

    socket.on('room_created', ({ roomCode, playerId, room }) => {
      setPlayerId(playerId);
      store.setRoom(room);
      store.setScreen('lobby');
      store.setError(null);
    });

    socket.on('room_joined', ({ playerId, room }) => {
      setPlayerId(playerId);
      store.setRoom(room);
      store.setScreen('lobby');
      store.setError(null);
    });

    socket.on('player_joined', ({ player }) => {
      store.addPlayer(player);
    });

    socket.on('player_left', ({ playerId }) => {
      store.removePlayer(playerId);
    });

    socket.on('player_reconnected', ({ playerId }) => {
      store.updatePlayer(playerId, { isConnected: true });
    });

    socket.on('game_started', ({ gameState }) => {
      store.setGameState(gameState);
      store.setScreen('game');
      store.clearMessages();
      store.clearStrokes();
    });

    socket.on('turn_started', ({ gameState }) => {
      store.setTurnResult(null);
      store.setRoundEndInfo(null);
      if (gameState?.currentTurn === 1) {
        store.setRoundStartInfo({ round: gameState.currentRound });
      } else {
        store.setRoundStartInfo(null);
      }
      store.setCurrentWord('');
      store.clearStrokes();
      store.setGameState(gameState);
    });

    socket.on('word_options', ({ words }) => {
      store.setWordOptions(words);
    });

    socket.on('word_selected', ({ wordLength, hint, word }) => {
      store.clearWordOptions();
      if (word) {
        store.setCurrentWord(word);
      }
      const gs = useGameStore.getState().gameState;
      if (gs) {
        store.setGameState({ ...gs, wordLength, hint, phase: 'DRAWING' });
      }
    });

    socket.on('drawing_data', (stroke) => {
      store.addStroke(stroke);
    });

    socket.on('drawing_point', ({ strokeId, point }) => {
      const strokes = useGameStore.getState().strokes;
      const updated = strokes.map((s) => {
        if (s.id === strokeId) {
          return { ...s, points: [...s.points, point] };
        }
        return s;
      });
      store.setStrokes(updated);
    });

    socket.on('canvas_cleared', () => {
      store.clearStrokes();
    });

    socket.on('canvas_undone', ({ strokes }) => {
      store.setStrokes(strokes);
    });

    socket.on('chat_message', (msg) => {
      store.addMessage(msg);
    });

    socket.on('correct_guess', ({ playerId, username, points }) => {
      store.markPlayerCorrect(playerId);
      const gs = useGameStore.getState().gameState;
      if (gs) {
        store.setGameState({
          ...gs,
          players: gs.players.map((p) =>
            p.id === playerId ? { ...p, score: p.score + points, hasGuessedCorrectly: true } : p
          ),
        });
      }
    });

    socket.on('hint_revealed', ({ hint }) => {
      store.updateHint(hint);
    });

    socket.on('timer_update', ({ timeRemaining }) => {
      store.updateTimeRemaining(timeRemaining);
    });

    socket.on('turn_ended', ({ result, gameState }) => {
      store.setTurnResult(result);
      store.setGameState(gameState);
    });

    socket.on('round_ended', ({ round, gameState }) => {
      store.setRoundEndInfo({ round });
      store.setGameState(gameState);
    });

    socket.on('game_ended', ({ result }) => {
      store.setFinalResult(result);
      store.setScreen('results');
    });

    socket.on('reconnect_state', ({ gameState, room, strokes }) => {
      store.setRoom(room);
      if (gameState) {
        store.setGameState(gameState);
        store.setStrokes(strokes);
        store.setScreen('game');
      } else {
        store.setScreen('lobby');
      }
    });

    return () => {
      socket.removeAllListeners();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createRoom = useCallback((username: string) => {
    getSocket().emit('create_room', { username });
  }, []);

  const joinRoom = useCallback((username: string, roomCode: string) => {
    getSocket().emit('join_room', { username, roomCode });
  }, []);

  const startGame = useCallback(() => {
    getSocket().emit('start_game');
  }, []);

  const selectWord = useCallback((word: string) => {
    getSocket().emit('select_word', { word });
  }, []);

  const sendMessage = useCallback((message: string) => {
    getSocket().emit('chat_message', { message });
  }, []);

  const sendStroke = useCallback((stroke: Parameters<GameSocket['emit']>[1] extends infer T ? T : never) => {
    getSocket().emit('drawing_data', stroke as any);
  }, []);

  const sendDrawingPoint = useCallback((strokeId: string, point: { x: number; y: number }) => {
    getSocket().emit('drawing_point', { strokeId, point });
  }, []);

  const clearCanvas = useCallback(() => {
    getSocket().emit('canvas_clear');
  }, []);

  const undoCanvas = useCallback(() => {
    getSocket().emit('canvas_undo');
  }, []);

  const leaveRoom = useCallback(() => {
    getSocket().emit('leave_room');
  }, []);

  return {
    createRoom,
    joinRoom,
    startGame,
    selectWord,
    sendMessage,
    sendStroke,
    sendDrawingPoint,
    clearCanvas,
    undoCanvas,
    leaveRoom,
  };
}
