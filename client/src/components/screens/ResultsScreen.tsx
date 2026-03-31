'use client';

import React from 'react';
import { useGameStore } from '@/stores/gameStore';
import FinalResults from '@/components/game/FinalResults';

interface ResultsScreenProps {
  onLeave: () => void;
}

export default function ResultsScreen({ onLeave }: ResultsScreenProps) {
  const finalResult = useGameStore((s) => s.finalResult);

  const handleLeave = () => {
    onLeave();
    useGameStore.getState().reset();
  };

  const handlePlayAgain = () => {
    useGameStore.getState().setFinalResult(null);
    useGameStore.getState().setScreen('lobby');
  };

  if (!finalResult) return null;

  return (
    <FinalResults
      result={finalResult}
      onPlayAgain={handlePlayAgain}
      onLeave={handleLeave}
    />
  );
}
