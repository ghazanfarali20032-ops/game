'use client';

import React, { useEffect, useCallback } from 'react';
import { useCanvas } from '@/hooks/useCanvas';
import { Toolbar } from './Toolbar';
import { useGameStore } from '@/stores/gameStore';
import type { DrawingStroke, DrawingPoint } from '@drawbattle/shared';

interface DrawingCanvasProps {
  isDrawer: boolean;
  onStrokeComplete: (stroke: DrawingStroke) => void;
  onDrawingPoint: (strokeId: string, point: DrawingPoint) => void;
  onClear: () => void;
  onUndo: () => void;
}

export default function DrawingCanvas({
  isDrawer,
  onStrokeComplete,
  onDrawingPoint,
  onClear,
  onUndo,
}: DrawingCanvasProps) {
  const strokes = useGameStore((s) => s.strokes);

  const {
    canvasRef,
    tool,
    setTool,
    startDrawing,
    continueDrawing,
    endDrawing,
    redrawAll,
    handleClear,
    handleUndo,
  } = useCanvas({ isDrawer, onStrokeComplete, onDrawingPoint, onClear, onUndo });

  useEffect(() => {
    if (!isDrawer) {
      redrawAll(strokes);
    } else if (strokes.length === 0) {
      redrawAll([]);
    }
  }, [isDrawer, strokes, redrawAll]);

  const onMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => startDrawing(e.nativeEvent),
    [startDrawing]
  );
  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => continueDrawing(e.nativeEvent),
    [continueDrawing]
  );
  const onTouchStart = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => startDrawing(e.nativeEvent),
    [startDrawing]
  );
  const onTouchMove = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => continueDrawing(e.nativeEvent),
    [continueDrawing]
  );

  return (
    <div className="flex flex-col gap-3 w-full h-full min-h-0">
      <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden border border-white/10 shadow-glass bg-white">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="w-full h-full cursor-crosshair touch-none"
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={endDrawing}
          onMouseLeave={endDrawing}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={endDrawing}
        />
        {!isDrawer && (
          <div className="absolute inset-0 cursor-default" style={{ pointerEvents: 'none' }} />
        )}
      </div>

      {isDrawer && (
        <Toolbar
          tool={tool}
          onToolChange={setTool}
          onClear={handleClear}
          onUndo={handleUndo}
        />
      )}
    </div>
  );
}
