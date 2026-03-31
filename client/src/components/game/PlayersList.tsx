'use client';
import React from 'react';
import { motion } from 'framer-motion';
import type { PlayerInfo } from '@drawbattle/shared';
import { useUserStore } from '@/stores/userStore';
import { cn } from '@/lib/utils';

interface PlayersListProps {
  players: PlayerInfo[];
  drawerId?: string;
  showScores?: boolean;
}

export default function PlayersList({ players, drawerId, showScores = true }: PlayersListProps) {
  const { playerId: myId } = useUserStore();
  const sorted = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="glass-card p-4 h-full overflow-y-auto">
      <h3 className="text-sm font-semibold text-white/60 mb-3 uppercase tracking-wider">Players</h3>
      <div className="space-y-2">
        {sorted.map((player, index) => (
          <motion.div
            key={player.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-xl transition-all',
              player.id === drawerId && 'bg-primary-500/20 border border-primary-400/30',
              player.id === myId && 'ring-1 ring-primary-400/30',
              !player.isConnected && 'opacity-40'
            )}
          >
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                index === 0 ? 'bg-yellow-500/30 text-yellow-300' :
                index === 1 ? 'bg-gray-400/30 text-gray-300' :
                index === 2 ? 'bg-orange-500/30 text-orange-300' :
                'bg-white/10 text-white/60'
              )}>
                {index + 1}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className={cn(
                    'text-sm font-medium truncate',
                    player.id === myId ? 'text-primary-300' : 'text-white/90'
                  )}>
                    {player.username}
                  </span>
                  {player.isHost && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-yellow-500/20 text-yellow-400 font-semibold shrink-0">
                      HOST
                    </span>
                  )}
                  {player.id === drawerId && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary-500/30 text-primary-300 font-semibold shrink-0">
                      DRAWING
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {player.hasGuessedCorrectly && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-green-400 text-lg"
                >
                  ✓
                </motion.span>
              )}
              {showScores && (
                <span className="text-sm font-bold text-white/70 tabular-nums">
                  {player.score}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
