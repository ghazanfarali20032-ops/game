'use client';
import React from 'react';
import { motion } from 'framer-motion';
import type { FinalResult } from '@drawbattle/shared';

interface FinalResultsProps {
  result: FinalResult;
  onPlayAgain: () => void;
  onLeave: () => void;
}

export default function FinalResults({ result, onPlayAgain, onLeave }: FinalResultsProps) {
  const sorted = [...result.players].sort((a, b) => b.score - a.score);

  return (
    <div className="h-full flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 max-w-lg w-full"
      >
        {/* Winner */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.3 }}
          className="text-center mb-8"
        >
          <motion.div
            animate={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="text-6xl mb-3"
          >
            👑
          </motion.div>
          <h1 className="text-3xl font-bold gradient-text mb-1">{result.winnerUsername}</h1>
          <p className="text-white/50 text-sm">wins the game!</p>
        </motion.div>

        {/* Rankings */}
        <div className="space-y-2 mb-8">
          {sorted.map((player, index) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className={`flex items-center justify-between px-4 py-3 rounded-xl ${
                index === 0
                  ? 'bg-yellow-500/10 border border-yellow-500/20'
                  : index === 1
                  ? 'bg-gray-400/10 border border-gray-400/20'
                  : index === 2
                  ? 'bg-orange-500/10 border border-orange-500/20'
                  : 'bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`text-lg font-bold ${
                  index === 0 ? 'text-yellow-400' :
                  index === 1 ? 'text-gray-300' :
                  index === 2 ? 'text-orange-400' :
                  'text-white/40'
                }`}>
                  #{index + 1}
                </span>
                <span className="text-white/90 font-medium">{player.username}</span>
              </div>
              <span className="text-lg font-bold text-white/80">{player.score} pts</span>
            </motion.div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLeave}
            className="btn-secondary flex-1"
          >
            Leave
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onPlayAgain}
            className="btn-primary flex-1"
          >
            Play Again
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
