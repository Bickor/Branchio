'use client';

import React, { useEffect, useCallback } from 'react';
import type { Person, Relationship } from '@/app/types';
import { REL_META } from '@/app/constants';
import { computeGraphLayout, computeEdgePath, computeEdgeLabelY } from '@/app/utils/graphLayout';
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
  const { nodePositions, svgWidth, svgHeight } = computeGraphLayout(people, relationships);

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
    <div className="bg-white rounded-xl shadow-lg overflow-hidden relative">
      {/* Pannable canvas */}
      <div
        ref={containerRef}
        className="w-full h-[70vh] cursor-grab active:cursor-grabbing touch-none select-none"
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
              <circle cx="20" cy="20" r="0.8" fill="#E5E7EB" />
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
          {relationships.map(rel => {
            const path = computeEdgePath(rel, nodePositions);
            if (!path) return null;

            const A = nodePositions[rel.personAId];
            const B = nodePositions[rel.personBId];
            if (!A || !B) return null;

            const meta = REL_META[rel.type];
            const labelX = (A.x + B.x) / 2;
            const labelY = computeEdgeLabelY(rel, nodePositions);

            return (
              <g key={`rel-${rel.id}`}>
                <path
                  d={path}
                  fill="none"
                  stroke={meta.color}
                  strokeWidth="2"
                  strokeDasharray={meta.dash === 'none' ? undefined : meta.dash}
                  opacity="0.85"
                />
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor="middle"
                  fontSize="10"
                  fill={meta.color}
                  fontWeight="600"
                  style={{ pointerEvents: 'none' }}
                >
                  {meta.label}
                  {rel.year ? ` (${rel.year})` : ''}
                </text>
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
      <div className="absolute bottom-14 right-4 flex flex-col gap-1 bg-white rounded-lg shadow-md border border-gray-200 p-1">
        <button
          onClick={handleFitToView}
          className="p-2 text-gray-600 hover:bg-gray-100 hover:text-blue-600 rounded transition"
          title="Fit to view"
        >
          <Maximize2 size={16} />
        </button>
        <button
          onClick={handleResetView}
          className="p-2 text-gray-600 hover:bg-gray-100 hover:text-blue-600 rounded transition"
          title="Reset zoom (100%)"
        >
          <RotateCcw size={16} />
        </button>
        <div className="border-t border-gray-200 my-0.5" />
        <button
          onClick={zoomIn}
          className="p-2 text-gray-600 hover:bg-gray-100 hover:text-blue-600 rounded transition"
          title="Zoom in"
        >
          <Plus size={16} />
        </button>
        <div className="text-center text-xs text-gray-500 font-medium py-0.5 select-none">
          {zoomPercent}%
        </div>
        <button
          onClick={zoomOut}
          className="p-2 text-gray-600 hover:bg-gray-100 hover:text-blue-600 rounded transition"
          title="Zoom out"
        >
          <Minus size={16} />
        </button>
      </div>

      {/* Legend - overlaid at bottom */}
      <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-gray-100 px-4 py-2">
        <GraphLegend />
      </div>
    </div>
  );
}
