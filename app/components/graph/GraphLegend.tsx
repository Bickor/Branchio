import React from 'react';
import type { RelType } from '@/app/types';
import { REL_META } from '@/app/constants';

export default function GraphLegend() {
  return (
    <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
      {(Object.entries(REL_META) as [RelType, (typeof REL_META)[RelType]][]).map(
        ([type, meta]) => (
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
        ),
      )}
    </div>
  );
}
