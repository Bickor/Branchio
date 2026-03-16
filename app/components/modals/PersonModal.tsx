import React from 'react';
import type { ModalTab } from '@/app/types';
import { X } from 'lucide-react';

interface PersonModalProps {
  title: string;
  activeTab: ModalTab;
  onTabChange: (tab: ModalTab) => void;
  onClose: () => void;
  /** Whether the relationships tab should be disabled. */
  relTabDisabled?: boolean;
  /** Badge count to show on the relationships tab. */
  relCount?: number;
  /** Content rendered in the scrollable body area. */
  children: React.ReactNode;
  /** Content rendered below the scrollable body (e.g. footer hint). */
  footer?: React.ReactNode;
}

export default function PersonModal({
  title,
  activeTab,
  onTabChange,
  onClose,
  relTabDisabled = false,
  relCount = 0,
  children,
  footer,
}: PersonModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center p-6 pb-0">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{title}</h2>
          <button onClick={onClose} className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 mt-4 px-6">
          <button
            onClick={() => onTabChange('details')}
            className={`pb-2 px-1 mr-6 text-sm font-medium border-b-2 transition ${
              activeTab === 'details'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            Details
          </button>
          <button
            onClick={() => {
              if (!relTabDisabled) onTabChange('relationships');
            }}
            disabled={relTabDisabled}
            className={`pb-2 px-1 text-sm font-medium border-b-2 transition ${
              activeTab === 'relationships'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            Relationships
            {relCount > 0 && (
              <span className="ml-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-full px-1.5 py-0.5">
                {relCount}
              </span>
            )}
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto p-6 flex-1">{children}</div>

        {/* Footer */}
        {footer}
      </div>
    </div>
  );
}
