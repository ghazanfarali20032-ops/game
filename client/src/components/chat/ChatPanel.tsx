'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/stores/gameStore';
import { useUserStore } from '@/stores/userStore';

interface ChatPanelProps {
  onSendMessage: (message: string) => void;
  isDrawer: boolean;
}

export default function ChatPanel({ onSendMessage, isDrawer }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messages = useGameStore((s) => s.messages);
  const { playerId } = useUserStore();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isDrawer) return;
    onSendMessage(input.trim());
    setInput('');
  };

  return (
    <div className="glass-card flex flex-col h-full">
      <div className="px-4 py-3 border-b border-white/10">
        <h3 className="text-sm font-semibold text-white/80">Chat</h3>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1 min-h-0">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={`text-sm py-1 px-2 rounded-lg ${
                msg.isCorrectGuess
                  ? 'bg-green-500/20 text-green-300 font-semibold'
                  : msg.isSystemMessage
                  ? 'text-yellow-300/80 italic'
                  : msg.playerId === playerId
                  ? 'text-white/90'
                  : 'text-white/70'
              }`}
            >
              {!msg.isSystemMessage && (
                <span className={`font-semibold ${
                  msg.playerId === playerId ? 'text-primary-300' : 'text-accent-cyan'
                }`}>
                  {msg.username}:{' '}
                </span>
              )}
              <span>{msg.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isDrawer ? "You're drawing..." : 'Type your guess...'}
            disabled={isDrawer}
            maxLength={200}
            className="input-field text-sm flex-1"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            disabled={isDrawer || !input.trim()}
            className="btn-primary px-4 py-2 text-sm"
          >
            Send
          </motion.button>
        </div>
      </form>
    </div>
  );
}
