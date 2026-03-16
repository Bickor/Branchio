import React from 'react';
import type { EdgeType } from '@/app/utils/graphLayout';
import { REL_META } from '@/app/constants';

/** Edge types to show in the graph legend (use 'parent' instead of separate father/mother). */
const LEGEND_TYPES: EdgeType[] = ['parent', 'adopted', 'married', 'divorced', 'partner', 'sibling'];

export default function GraphLegend() {
  return (
    <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-300">
      {LEGEND_TYPES.map(type => {
        const meta = REL_META[type];
        return (
          <div key={type} className="flex items-center gap-2">
            <svg width="32" height="8">
              <line
                x1="0"
                y1="4"
                x2="32"
                y2="4"
                stroke={meta.color}
                strokeWidth="2"
                strokeDasharray={meta.dash === 'none' ? undefined : meta.dash}
              />
            </svg>
            <span>{meta.label}</span>
          </div>
        );
      })}
    </div>
  );
}
