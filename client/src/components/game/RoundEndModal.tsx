'use client';
import React from 'react';
import { motion } from 'framer-motion';
import type { PlayerInfo } from '@drawbattle/shared';

interface RoundEndModalProps {
  round: number;
  players: PlayerInfo[];
}

export default function RoundEndModal({ round, players }: RoundEndModalProps) {
  const sorted = [...players].sort((a, b) => b.score - a.score);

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
        className="glass-card p-8 max-w-md w-full mx-4"
      >
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold gradient-text mb-1">Round {round} Complete!</h2>
          <p className="text-sm text-white/40">Next round starting soon...</p>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2">
            Scoreboard
          </h3>
          {sorted.map((player, index) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.08 }}
              className={`flex items-center justify-between px-4 py-2.5 rounded-xl ${
                index === 0
                  ? 'bg-yellow-500/10 border border-yellow-500/20'
                  : 'bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`text-sm font-bold ${
                  index === 0 ? 'text-yellow-400' :
                  index === 1 ? 'text-gray-300' :
                  index === 2 ? 'text-orange-400' :
                  'text-white/40'
                }`}>
                  #{index + 1}
                </span>
                <span className="text-sm text-white/90">{player.username}</span>
              </div>
              <span className="text-sm font-bold text-white/80">{player.score} pts</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
