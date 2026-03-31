'use client';
import React from 'react';
import { motion } from 'framer-motion';
import type { TurnResult } from '@drawbattle/shared';
import { useGameStore } from '@/stores/gameStore';

interface ResultModalProps {
  result: TurnResult;
}

export default function ResultModal({ result }: ResultModalProps) {
  const players = useGameStore((s) => s.gameState?.players ?? []);
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass-card p-8 max-w-md w-full mx-4 max-h-[80vh] overflow-y-auto"
      >
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-white/80 mb-2">Time's Up!</h2>
          <div className="text-3xl font-bold gradient-text capitalize">{result.word}</div>
          <p className="text-sm text-white/40 mt-1">
            Drawn by {result.drawerUsername} (+{result.drawerPoints} pts)
          </p>
        </div>

        {sortedPlayers.length > 0 && (
          <div className="space-y-2 mb-6">
            <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2">
              Scoreboard
            </h3>
            {sortedPlayers.map((player, index) => (
              <div
                key={player.id}
                className={`flex items-center justify-between px-4 py-2 rounded-xl ${
                  index === 0 ? 'bg-yellow-500/10 border border-yellow-500/20' : 'bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white/50">#{index + 1}</span>
                  <span className="text-sm text-white/90">{player.username}</span>
                </div>
                <span className="text-sm font-bold text-white/80">{player.score} pts</span>
              </div>
            ))}
          </div>
        )}

        {result.guesses.length > 0 ? (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2">
              Correct Guesses
            </h3>
            {result.guesses
              .sort((a, b) => a.timeMs - b.timeMs)
              .map((guess, index) => (
                <motion.div
                  key={guess.playerId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between px-4 py-2 rounded-xl bg-white/5"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-primary-300">#{index + 1}</span>
                    <span className="text-sm text-white/90">{guess.username}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-white/40">
                      {(guess.timeMs / 1000).toFixed(1)}s
                    </span>
                    <span className="text-sm font-bold text-green-400">+{guess.points}</span>
                  </div>
                </motion.div>
              ))}
          </div>
        ) : (
          <p className="text-center text-white/40 text-sm">Nobody guessed the word!</p>
        )}
      </motion.div>
    </motion.div>
  );
}
