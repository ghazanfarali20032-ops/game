'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/stores/gameStore';
import { useUserStore } from '@/stores/userStore';

export default function GameHeader() {
  const gameState = useGameStore((s) => s.gameState);
  const currentWord = useGameStore((s) => s.currentWord);
  const { playerId } = useUserStore();

  if (!gameState) return null;

  const isDrawer = gameState.drawerId === playerId;
  const isDrawing = gameState.phase === 'DRAWING';
  const isWordSelection = gameState.phase === 'WORD_SELECTION';

  const displayWord = isDrawer && isDrawing && currentWord
    ? currentWord
    : gameState.hint || '...';

  const statusText = isWordSelection
    ? isDrawer ? 'Choose a word!' : `${gameState.drawerUsername} is choosing a word...`
    : isDrawer ? "You're drawing!" : `${gameState.drawerUsername} is drawing`;

  return (
    <div className="glass-card px-6 py-3 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3">
        <div className="text-xs font-semibold text-white/50 uppercase tracking-wider">
          Round {gameState.currentRound}/{gameState.totalRounds}
        </div>
        <div className="w-px h-6 bg-white/10" />
        <div className="text-xs text-white/40">
          Turn {gameState.currentTurn}
        </div>
      </div>

      <div className="flex-1 text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={displayWord}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="text-xl font-mono tracking-[0.3em] text-white/90"
          >
            {isDrawing ? (
              isDrawer ? (
                <span className="text-green-400 font-bold uppercase">{currentWord}</span>
              ) : (
                <span>{gameState.hint}</span>
              )
            ) : isWordSelection ? (
              <span className="text-white/40">...</span>
            ) : (
              ''
            )}
          </motion.div>
        </AnimatePresence>
        <div className="text-xs text-white/40 mt-1">{statusText}</div>
      </div>

      <div className="flex items-center gap-3">
        {isDrawing && (
          <motion.div
            className={`text-2xl font-bold tabular-nums ${
              gameState.timeRemaining <= 10 ? 'text-red-400' :
              gameState.timeRemaining <= 20 ? 'text-yellow-400' :
              'text-white/90'
            }`}
            animate={gameState.timeRemaining <= 10 ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.5, repeat: gameState.timeRemaining <= 10 ? Infinity : 0 }}
          >
            {gameState.timeRemaining}s
          </motion.div>
        )}
      </div>
    </div>
  );
}
