'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { RoomInfo } from '@drawbattle/shared';
import { GAME_CONFIG } from '@drawbattle/shared';
import { useUserStore } from '@/stores/userStore';

interface LobbyViewProps {
  room: RoomInfo;
  onStartGame: () => void;
  onLeave: () => void;
}

export default function LobbyView({ room, onStartGame, onLeave }: LobbyViewProps) {
  const [copied, setCopied] = useState(false);
  const { playerId } = useUserStore();
  const isHost = room.hostId === playerId;

  const copyCode = async () => {
    await navigator.clipboard.writeText(room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 max-w-lg w-full"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">Game Lobby</h1>
          <p className="text-white/50 text-sm">Waiting for players...</p>
        </div>

        {/* Room Code */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          onClick={copyCode}
          className="cursor-pointer glass-card-hover p-4 mb-6 text-center"
        >
          <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Room Code</p>
          <p className="text-4xl font-bold tracking-[0.5em] gradient-text">{room.code}</p>
          <p className="text-xs text-white/30 mt-2">
            {copied ? '✓ Copied!' : 'Click to copy'}
          </p>
        </motion.div>

        {/* Players List */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">
              Players
            </h3>
            <span className="text-sm text-white/40">
              {room.players.length}/{room.maxPlayers}
            </span>
          </div>
          <div className="space-y-2">
            <AnimatePresence>
              {room.players.map((player, index) => (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/5"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold text-white">
                      {player.username[0].toUpperCase()}
                    </div>
                    <span className={`text-sm font-medium ${
                      player.id === playerId ? 'text-primary-300' : 'text-white/90'
                    }`}>
                      {player.username}
                      {player.id === playerId && ' (You)'}
                    </span>
                  </div>
                  {player.isHost && (
                    <span className="text-[10px] px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 font-semibold">
                      HOST
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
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
          {isHost && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onStartGame}
              disabled={room.players.length < GAME_CONFIG.MIN_PLAYERS}
              className="btn-primary flex-1"
            >
              {room.players.length < GAME_CONFIG.MIN_PLAYERS
                ? `Need ${GAME_CONFIG.MIN_PLAYERS - room.players.length} more`
                : 'Start Game'}
            </motion.button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
