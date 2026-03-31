'use client';

import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/stores/gameStore';
import { useUserStore } from '@/stores/userStore';
import DrawingCanvas from '@/components/canvas/DrawingCanvas';
import ChatPanel from '@/components/chat/ChatPanel';
import PlayersList from '@/components/game/PlayersList';
import GameHeader from '@/components/game/GameHeader';
import WordSelection from '@/components/game/WordSelection';
import ResultModal from '@/components/game/ResultModal';
import RoundEndModal from '@/components/game/RoundEndModal';
import RoundStartModal from '@/components/game/RoundStartModal';
import type { DrawingStroke, DrawingPoint } from '@drawbattle/shared';

interface GameScreenProps {
  socket: {
    selectWord: (word: string) => void;
    sendMessage: (message: string) => void;
    sendStroke: (stroke: any) => void;
    sendDrawingPoint: (strokeId: string, point: { x: number; y: number }) => void;
    clearCanvas: () => void;
    undoCanvas: () => void;
  };
}

export default function GameScreen({ socket }: GameScreenProps) {
  const gameState = useGameStore((s) => s.gameState);
  const wordOptions = useGameStore((s) => s.wordOptions);
  const turnResult = useGameStore((s) => s.turnResult);
  const roundStartInfo = useGameStore((s) => s.roundStartInfo);
  const roundEndInfo = useGameStore((s) => s.roundEndInfo);
  const { playerId } = useUserStore();

  if (!gameState) return null;

  const isDrawer = gameState.drawerId === playerId;

  const handleStrokeComplete = (stroke: DrawingStroke) => {
    socket.sendStroke(stroke);
    useGameStore.getState().addStroke(stroke);
  };

  const handleDrawingPoint = (strokeId: string, point: DrawingPoint) => {
    socket.sendDrawingPoint(strokeId, point);
  };

  const handleClear = () => {
    socket.clearCanvas();
    useGameStore.getState().clearStrokes();
  };

  const handleUndo = () => {
    socket.undoCanvas();
    useGameStore.getState().removeLastStroke();
  };

  return (
    <div className="h-screen flex flex-col p-3 gap-3 overflow-hidden">
      <GameHeader />

      <div className="flex-1 flex gap-3 min-h-0">
        <div className="w-56 shrink-0 hidden lg:block">
          <PlayersList
            players={gameState.players}
            drawerId={gameState.drawerId}
            showScores
          />
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <DrawingCanvas
            isDrawer={isDrawer}
            onStrokeComplete={handleStrokeComplete}
            onDrawingPoint={handleDrawingPoint}
            onClear={handleClear}
            onUndo={handleUndo}
          />
        </div>

        <div className="w-72 shrink-0 hidden md:block">
          <ChatPanel
            onSendMessage={socket.sendMessage}
            isDrawer={isDrawer}
          />
        </div>
      </div>

      <div className="lg:hidden md:hidden flex gap-2">
        <div className="flex-1 max-h-40 overflow-y-auto">
          <PlayersList
            players={gameState.players}
            drawerId={gameState.drawerId}
            showScores
          />
        </div>
        <div className="flex-1 max-h-40">
          <ChatPanel
            onSendMessage={socket.sendMessage}
            isDrawer={isDrawer}
          />
        </div>
      </div>

      {/* Word Selection Modal (drawer only) */}
      <AnimatePresence>
        {wordOptions.length > 0 && isDrawer && (
          <WordSelection words={wordOptions} onSelect={socket.selectWord} />
        )}
      </AnimatePresence>

      {/* Turn Result Modal */}
      <AnimatePresence>
        {turnResult && gameState.phase === 'TURN_RESULT' && (
          <ResultModal result={turnResult} />
        )}
      </AnimatePresence>

      {/* Round Start Modal */}
      <AnimatePresence>
        {roundStartInfo && !turnResult && !roundEndInfo && (
          <RoundStartModal round={roundStartInfo.round} />
        )}
      </AnimatePresence>

      {/* Round End Modal */}
      <AnimatePresence>
        {roundEndInfo && !turnResult && (
          <RoundEndModal round={roundEndInfo.round} players={gameState.players} />
        )}
      </AnimatePresence>
    </div>
  );
}
