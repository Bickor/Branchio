'use client';

import React, { useEffect, useCallback } from 'react';
import type { Person, Relationship } from '@/app/types';
import { REL_META } from '@/app/constants';
import { computeGraphLayout } from '@/app/utils/graphLayout';
import { useCanvasPan } from '@/app/hooks/useCanvasPan';
import GraphNode from './GraphNode';
import GraphLegend from './GraphLegend';
import { Maximize2, Plus, Minus, RotateCcw } from 'lucide-react';

interface GraphViewProps {
  people: Person[];
  relationships: Relationship[];
  onEditPerson: (person: Person) => void;
}

export default function GraphView({ people, relationships, onEditPerson }: GraphViewProps) {
  const { nodePositions, edges, svgWidth, svgHeight } = computeGraphLayout(people, relationships);

  const {
    state,
    containerRef,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onWheel,
    fitToView,
    resetView,
    zoomIn,
    zoomOut,
  } = useCanvasPan();

  const handleFitToView = useCallback(() => {
    fitToView(svgWidth, svgHeight);
  }, [fitToView, svgWidth, svgHeight]);

  const handleResetView = useCallback(() => {
    resetView(svgWidth, svgHeight);
  }, [resetView, svgWidth, svgHeight]);

  // Auto-fit on first render
  useEffect(() => {
    // Small delay to ensure the container has been measured
    const frame = requestAnimationFrame(() => {
      fitToView(svgWidth, svgHeight);
    });
    return () => cancelAnimationFrame(frame);
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const viewBox = `${state.panX} ${state.panY} ${
    containerRef.current
      ? containerRef.current.clientWidth / state.zoom
      : svgWidth
  } ${
    containerRef.current
      ? containerRef.current.clientHeight / state.zoom
      : svgHeight
  }`;

  const zoomPercent = Math.round(state.zoom * 100);

  return (
    <div className="overflow-hidden relative w-full h-full flex flex-col">
      {/* Pannable canvas */}
      <div
        ref={containerRef}
        className="w-full flex-1 min-h-0 cursor-grab active:cursor-grabbing touch-none select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
      >
        <svg
          className="w-full h-full"
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Background grid pattern */}
          <defs>
            <pattern
              id="graph-grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="20" cy="20" r="0.8" style={{ fill: 'var(--grid-dot)' }} />
            </pattern>
          </defs>
          <rect
            x={state.panX - 5000}
            y={state.panY - 5000}
            width="10000"
            height="10000"
            fill="url(#graph-grid)"
          />

          {/* Edges */}
          {edges.map(edge => {
            const meta = REL_META[edge.type];
            const rel = relationships.find(r => r.id === edge.relId);

            return (
              <g key={`rel-${edge.relId}`}>
                <path
                  d={edge.path}
                  fill="none"
                  stroke={meta.color}
                  strokeWidth="2"
                  strokeDasharray={meta.dash === 'none' ? undefined : meta.dash}
                  opacity="0.85"
                />
                {!edge.hideLabel && (
                  <text
                    x={edge.labelX}
                    y={edge.labelY}
                    textAnchor="middle"
                    fontSize="10"
                    fill={meta.color}
                    fontWeight="600"
                    style={{ pointerEvents: 'none' }}
                  >
                    {meta.label}
                    {rel?.year ? ` (${rel.year})` : ''}
                  </text>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {people.map(person => {
            const pos = nodePositions[person.id];
            if (!pos) return null;
            return (
              <GraphNode
                key={person.id}
                person={person}
                x={pos.x}
                y={pos.y}
                onEdit={onEditPerson}
              />
            );
          })}
        </svg>
      </div>

      {/* Controls overlay */}
      <div className="absolute bottom-3 right-3 flex flex-col gap-1 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-1">
        <button
          onClick={handleFitToView}
          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400 rounded transition"
          title="Fit to view"
        >
          <Maximize2 size={16} />
        </button>
        <button
          onClick={handleResetView}
          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400 rounded transition"
          title="Reset zoom (100%)"
        >
          <RotateCcw size={16} />
        </button>
        <div className="border-t border-gray-200 dark:border-gray-700 my-0.5" />
        <button
          onClick={zoomIn}
          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400 rounded transition"
          title="Zoom in"
        >
          <Plus size={16} />
        </button>
        <div className="text-center text-xs text-gray-500 dark:text-gray-400 font-medium py-0.5 select-none">
          {zoomPercent}%
        </div>
        <button
          onClick={zoomOut}
          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400 rounded transition"
          title="Zoom out"
        >
          <Minus size={16} />
        </button>
      </div>

      {/* Legend - overlaid at bottom-left */}
      <div className="absolute bottom-3 left-3 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-lg shadow-md border border-gray-200 dark:border-gray-700 px-3 py-2">
        <GraphLegend />
      </div>
    </div>
  );
}
