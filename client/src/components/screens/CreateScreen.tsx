'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/stores/gameStore';
import { useUserStore } from '@/stores/userStore';

interface CreateScreenProps {
  onCreate: (username: string) => void;
}

export default function CreateScreen({ onCreate }: CreateScreenProps) {
  const setScreen = useGameStore((s) => s.setScreen);
  const { username } = useUserStore();

  const handleCreate = () => {
    onCreate(username);
  };

  return (
    <div className="h-full flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 max-w-md w-full"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold gradient-text mb-2">Create Room</h2>
          <p className="text-white/50 text-sm">
            A unique room code will be generated for your friends to join.
          </p>
        </div>

        <div className="glass-card p-6 mb-6 text-center">
          <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Playing as</p>
          <p className="text-xl font-bold text-primary-300">{username}</p>
        </div>

        <div className="space-y-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCreate}
            className="btn-primary w-full text-lg"
          >
            Create Room
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setScreen('home')}
            className="btn-secondary w-full"
          >
            Back
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
