'use client';

import React from 'react';
import { useGameStore } from '@/stores/gameStore';
import LobbyView from '@/components/lobby/LobbyView';

interface LobbyScreenProps {
  onStartGame: () => void;
  onLeave: () => void;
}

export default function LobbyScreen({ onStartGame, onLeave }: LobbyScreenProps) {
  const room = useGameStore((s) => s.room);

  const handleLeave = () => {
    onLeave();
    useGameStore.getState().setRoom(null);
    useGameStore.getState().setScreen('home');
  };

  if (!room) return null;

  return <LobbyView room={room} onStartGame={onStartGame} onLeave={handleLeave} />;
}
