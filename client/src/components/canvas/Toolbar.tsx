'use client';

import React from 'react';
import { motion } from 'framer-motion';
import type { CanvasTool } from '@/hooks/useCanvas';

const COLORS = [
  '#000000', '#FFFFFF', '#808080', '#C0C0C0',
  '#FF0000', '#FF6600', '#FFFF00', '#00FF00',
  '#00FFFF', '#0000FF', '#9900FF', '#FF00FF',
  '#8B4513', '#FF69B4', '#228B22', '#000080',
];

const BRUSH_SIZES = [2, 4, 8, 14, 24];

interface ToolbarProps {
  tool: CanvasTool;
  onToolChange: (tool: CanvasTool) => void;
  onClear: () => void;
  onUndo: () => void;
}

export function Toolbar({ tool, onToolChange, onClear, onUndo }: ToolbarProps) {
  return (
    <div className="glass-card p-3 flex flex-wrap items-center gap-3">
      {/* Colors */}
      <div className="flex flex-wrap gap-1">
        {COLORS.map((color) => (
          <motion.button
            key={color}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            className={`w-7 h-7 rounded-lg border-2 transition-all ${
              tool.color === color && tool.type === 'pen'
                ? 'border-primary-400 scale-110'
                : 'border-white/20'
            }`}
            style={{ backgroundColor: color }}
            onClick={() => onToolChange({ ...tool, color, type: 'pen' })}
          />
        ))}
      </div>

      <div className="w-px h-8 bg-white/10" />

      {/* Brush Sizes */}
      <div className="flex items-center gap-2">
        {BRUSH_SIZES.map((size) => (
          <motion.button
            key={size}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className={`flex items-center justify-center w-9 h-9 rounded-lg transition-all ${
              tool.width === size ? 'bg-primary-500/30 border border-primary-400' : 'hover:bg-white/5'
            }`}
            onClick={() => onToolChange({ ...tool, width: size })}
          >
            <div
              className="rounded-full bg-white"
              style={{ width: Math.min(size + 2, 20), height: Math.min(size + 2, 20) }}
            />
          </motion.button>
        ))}
      </div>

      <div className="w-px h-8 bg-white/10" />

      {/* Tools */}
      <div className="flex items-center gap-2">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onToolChange({ ...tool, type: 'pen' })}
          className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
            tool.type === 'pen' ? 'bg-primary-500 text-white' : 'text-white/60 hover:text-white hover:bg-white/5'
          }`}
        >
          Pen
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onToolChange({ ...tool, type: 'eraser' })}
          className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
            tool.type === 'eraser' ? 'bg-primary-500 text-white' : 'text-white/60 hover:text-white hover:bg-white/5'
          }`}
        >
          Eraser
        </motion.button>
      </div>

      <div className="w-px h-8 bg-white/10" />

      {/* Actions */}
      <div className="flex items-center gap-2">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onUndo}
          className="px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-all"
        >
          Undo
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClear}
          className="px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
        >
          Clear
        </motion.button>
      </div>
    </div>
  );
}
