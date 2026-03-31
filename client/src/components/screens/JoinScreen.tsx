'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/stores/gameStore';
import { useUserStore } from '@/stores/userStore';

interface JoinScreenProps {
  onJoin: (username: string, roomCode: string) => void;
}

export default function JoinScreen({ onJoin }: JoinScreenProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const setScreen = useGameStore((s) => s.setScreen);
  const { username } = useUserStore();

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError('Please enter a room code');
      return;
    }
    if (trimmed.length !== 6) {
      setError('Room code must be 6 characters');
      return;
    }
    onJoin(username, trimmed);
  };

  return (
    <div className="h-full flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 max-w-md w-full"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold gradient-text mb-2">Join Room</h2>
          <p className="text-white/50 text-sm">
            Enter the room code shared by your friend.
          </p>
        </div>

        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <input
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setError('');
              }}
              placeholder="ENTER CODE"
              maxLength={6}
              autoFocus
              className="input-field text-center text-2xl tracking-[0.5em] font-bold uppercase"
            />
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-red-400 mt-2 text-center"
              >
                {error}
              </motion.p>
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="btn-primary w-full text-lg"
          >
            Join Room
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => setScreen('home')}
            className="btn-secondary w-full"
          >
            Back
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
