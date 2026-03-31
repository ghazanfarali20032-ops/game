'use client';

import { useRef, useCallback, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { DrawingStroke, DrawingPoint } from '@drawbattle/shared';

interface UseCanvasOptions {
  isDrawer: boolean;
  onStrokeComplete: (stroke: DrawingStroke) => void;
  onDrawingPoint: (strokeId: string, point: DrawingPoint) => void;
  onClear: () => void;
  onUndo: () => void;
}

export interface CanvasTool {
  type: 'pen' | 'eraser';
  color: string;
  width: number;
}

export function useCanvas({ isDrawer, onStrokeComplete, onDrawingPoint, onClear, onUndo }: UseCanvasOptions) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const currentStrokeRef = useRef<DrawingStroke | null>(null);
  const localStrokesRef = useRef<DrawingStroke[]>([]);

  const [tool, setTool] = useState<CanvasTool>({
    type: 'pen',
    color: '#000000',
    width: 3,
  });

  const getCanvasPoint = useCallback((e: MouseEvent | TouchEvent): DrawingPoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in e) {
      const touch = e.touches[0];
      if (!touch) return null;
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }, []);

  const drawStroke = useCallback((stroke: DrawingStroke) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || stroke.points.length < 2) return;

    ctx.save();
    ctx.strokeStyle = stroke.tool === 'eraser' ? '#FFFFFF' : stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';

    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);

    for (let i = 1; i < stroke.points.length; i++) {
      const midX = (stroke.points[i - 1].x + stroke.points[i].x) / 2;
      const midY = (stroke.points[i - 1].y + stroke.points[i].y) / 2;
      ctx.quadraticCurveTo(stroke.points[i - 1].x, stroke.points[i - 1].y, midX, midY);
    }

    const last = stroke.points[stroke.points.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
    ctx.restore();
  }, []);

  const drawPoint = useCallback((stroke: DrawingStroke, point: DrawingPoint) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || stroke.points.length === 0) return;

    ctx.save();
    ctx.strokeStyle = stroke.tool === 'eraser' ? '#FFFFFF' : stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';

    const prev = stroke.points[stroke.points.length - 1];
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    ctx.restore();
  }, []);

  const redrawAll = useCallback((strokes: DrawingStroke[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const stroke of strokes) {
      drawStroke(stroke);
    }
    localStrokesRef.current = [...strokes];
  }, [drawStroke]);

  const clearAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    localStrokesRef.current = [];
  }, []);

  const startDrawing = useCallback((e: MouseEvent | TouchEvent) => {
    if (!isDrawer) return;
    e.preventDefault();

    const point = getCanvasPoint(e);
    if (!point) return;

    isDrawingRef.current = true;
    const stroke: DrawingStroke = {
      id: uuidv4(),
      points: [point],
      color: tool.color,
      width: tool.width,
      tool: tool.type,
    };
    currentStrokeRef.current = stroke;
  }, [isDrawer, tool, getCanvasPoint]);

  const continueDrawing = useCallback((e: MouseEvent | TouchEvent) => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    e.preventDefault();

    const point = getCanvasPoint(e);
    if (!point) return;

    const stroke = currentStrokeRef.current;
    drawPoint(stroke, point);
    stroke.points.push(point);

    onDrawingPoint(stroke.id, point);
  }, [getCanvasPoint, drawPoint, onDrawingPoint]);

  const endDrawing = useCallback(() => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;

    isDrawingRef.current = false;
    const stroke = currentStrokeRef.current;
    currentStrokeRef.current = null;

    if (stroke.points.length >= 2) {
      localStrokesRef.current.push(stroke);
      onStrokeComplete(stroke);
    }
  }, [onStrokeComplete]);

  const handleClear = useCallback(() => {
    if (!isDrawer) return;
    clearAll();
    onClear();
  }, [isDrawer, clearAll, onClear]);

  const handleUndo = useCallback(() => {
    if (!isDrawer) return;
    localStrokesRef.current.pop();
    redrawAll(localStrokesRef.current);
    onUndo();
  }, [isDrawer, redrawAll, onUndo]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  return {
    canvasRef,
    tool,
    setTool,
    startDrawing,
    continueDrawing,
    endDrawing,
    drawStroke,
    drawPoint,
    redrawAll,
    clearAll,
    handleClear,
    handleUndo,
    localStrokesRef,
  };
}
