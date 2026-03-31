'use client';
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/stores/gameStore';

interface RoundStartModalProps {
  round: number;
}

export default function RoundStartModal({ round }: RoundStartModalProps) {
  const setRoundStartInfo = useGameStore((s) => s.setRoundStartInfo);

  useEffect(() => {
    const t = setTimeout(() => setRoundStartInfo(null), 1800);
    return () => clearTimeout(t);
  }, [setRoundStartInfo]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass-card px-10 py-8 max-w-sm w-full mx-4 text-center"
      >
        <div className="text-sm text-white/50 uppercase tracking-wider mb-2">Starting</div>
        <div className="text-4xl font-bold gradient-text">Round {round}</div>
        <div className="text-sm text-white/40 mt-2">Everyone draws once per round (3 rounds total).</div>
      </motion.div>
    </motion.div>
  );
}

