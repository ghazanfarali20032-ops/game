'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/stores/gameStore';
import { useUserStore } from '@/stores/userStore';

export default function HomeScreen() {
  const setScreen = useGameStore((s) => s.setScreen);
  const { username, reset: resetUser } = useUserStore();

  return (
    <div className="h-full flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 max-w-md w-full"
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">DrawBattle</h1>
          <p className="text-white/50">
            Welcome, <span className="text-primary-300 font-semibold">{username}</span>!
          </p>
        </div>

        <div className="space-y-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setScreen('create')}
            className="btn-primary w-full text-lg py-4"
          >
            <div className="flex items-center justify-center gap-3">
              <span className="text-2xl">+</span>
              <span>Create Room</span>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setScreen('join')}
            className="btn-secondary w-full text-lg py-4"
          >
            <div className="flex items-center justify-center gap-3">
              <span className="text-2xl">→</span>
              <span>Join Room</span>
            </div>
          </motion.button>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              resetUser();
              setScreen('username');
            }}
            className="text-xs text-white/30 hover:text-white/60 transition-colors"
          >
            Change username
          </button>
        </div>
      </motion.div>
    </div>
  );
}
