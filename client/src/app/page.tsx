'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSocket } from '@/hooks/useSocket';
import { useGameStore } from '@/stores/gameStore';
import { useUserStore } from '@/stores/userStore';
import UsernameScreen from '@/components/screens/UsernameScreen';
import HomeScreen from '@/components/screens/HomeScreen';
import CreateScreen from '@/components/screens/CreateScreen';
import JoinScreen from '@/components/screens/JoinScreen';
import LobbyScreen from '@/components/screens/LobbyScreen';
import GameScreen from '@/components/screens/GameScreen';
import ResultsScreen from '@/components/screens/ResultsScreen';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export default function Home() {
  const socket = useSocket();
  const screen = useGameStore((s) => s.screen);
  const error = useGameStore((s) => s.error);
  const setError = useGameStore((s) => s.setError);
  const username = useUserStore((s) => s.username);

  useEffect(() => {
    if (username && screen === 'username') {
      useGameStore.getState().setScreen('home');
    }
  }, [username, screen]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, setError]);

  return (
    <main className="relative h-full overflow-y-auto">
      {/* Error Toast */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] glass-card px-6 py-3 border-red-400/30 bg-red-500/10"
          >
            <p className="text-sm text-red-300">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Screens */}
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          {screen === 'username' && <UsernameScreen onSubmit={(name) => {
            useUserStore.getState().setUsername(name);
            useGameStore.getState().setScreen('home');
          }} />}
          {screen === 'home' && <HomeScreen />}
          {screen === 'create' && <CreateScreen onCreate={socket.createRoom} />}
          {screen === 'join' && <JoinScreen onJoin={socket.joinRoom} />}
          {screen === 'lobby' && <LobbyScreen onStartGame={socket.startGame} onLeave={socket.leaveRoom} />}
          {screen === 'game' && <GameScreen socket={socket} />}
          {screen === 'results' && <ResultsScreen onLeave={socket.leaveRoom} />}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
