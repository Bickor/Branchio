import React from 'react';
import type { Person } from '@/app/types';

interface GraphNodeProps {
  person: Person;
  x: number;
  y: number;
  onEdit: (person: Person) => void;
}

const NODE_W = 180;
const NODE_H = 80;
const RADIUS = 10;
const HEADER_H = 30;

export default function GraphNode({ person, x, y, onEdit }: GraphNodeProps) {
  const yParts: string[] = [];
  if (person.birthYear) yParts.push(`b. ${person.birthYear}`);
  if (person.deathYear) yParts.push(`d. ${person.deathYear}`);
  const years = yParts.join('  ');

  return (
    <g style={{ filter: `drop-shadow(0 2px 6px var(--node-shadow))` }}>
      <defs>
        <clipPath id={`cp-${person.id}`}>
          <rect
            x={x - NODE_W / 2}
            y={y - NODE_H / 2}
            width={NODE_W}
            height={NODE_H}
            rx={RADIUS}
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#cp-${person.id})`}>
        <rect
          x={x - NODE_W / 2}
          y={y - NODE_H / 2}
          width={NODE_W}
          height={NODE_H}
          style={{ fill: 'var(--node-bg)' }}
        />
        <rect
          x={x - NODE_W / 2}
          y={y - NODE_H / 2}
          width={NODE_W}
          height={HEADER_H}
          style={{ fill: 'var(--node-header)' }}
        />
      </g>
      <rect
        x={x - NODE_W / 2}
        y={y - NODE_H / 2}
        width={NODE_W}
        height={NODE_H}
        rx={RADIUS}
        fill="none"
        style={{ stroke: 'var(--node-border)' }}
        strokeWidth="1.5"
      />
      <text
        x={x}
        y={y - NODE_H / 2 + HEADER_H - 9}
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        style={{ fill: 'var(--node-name)', pointerEvents: 'none' }}
      >
        {person.name.length > 22 ? person.name.slice(0, 21) + '\u2026' : person.name}
      </text>
      {years && (
        <text
          x={x}
          y={y + 14}
          textAnchor="middle"
          fontSize="11"
          style={{ fill: 'var(--node-years)', pointerEvents: 'none' }}
        >
          {years}
        </text>
      )}
      <g onClick={() => onEdit(person)} style={{ cursor: 'pointer' }} data-interactive>
        <circle
          cx={x + NODE_W / 2 - 16}
          cy={y + NODE_H / 2 - 16}
          r="12"
          style={{ fill: 'var(--node-edit-bg)', stroke: 'var(--node-edit-border)' }}
          strokeWidth="1.5"
        />
        <text
          x={x + NODE_W / 2 - 16}
          y={y + NODE_H / 2 - 11}
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          style={{ fill: 'var(--node-edit-icon)', pointerEvents: 'none' }}
        >
          &#x270E;
        </text>
      </g>
    </g>
  );
}
