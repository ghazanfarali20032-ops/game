'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GAME_CONFIG } from '@drawbattle/shared';

interface WordSelectionProps {
  words: string[];
  onSelect: (word: string) => void;
}

export default function WordSelection({ words, onSelect }: WordSelectionProps) {
  const [timeLeft, setTimeLeft] = useState<number>(GAME_CONFIG.WORD_SELECT_TIME);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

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
        exit={{ scale: 0.8, opacity: 0 }}
        className="glass-card p-8 max-w-lg w-full mx-4"
      >
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold gradient-text mb-2">Choose a Word</h2>
          <div className="flex items-center justify-center gap-2">
            <span className="text-white/50 text-sm">Time left:</span>
            <motion.span
              className={`text-xl font-bold ${timeLeft <= 3 ? 'text-red-400' : 'text-white'}`}
              animate={timeLeft <= 3 ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              {timeLeft}s
            </motion.span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {words.map((word, index) => (
            <motion.button
              key={word}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(word)}
              className="glass-card-hover p-4 text-center"
            >
              <span className="text-lg font-semibold text-white capitalize">{word}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
