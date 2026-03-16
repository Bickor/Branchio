import React from 'react';
import type { Person, Relationship } from '@/app/types';
import { REL_META } from '@/app/constants';
import { getName, getRoleLabel } from '@/app/utils/treeHelpers';
import { Edit2, Trash2 } from 'lucide-react';

interface RelationshipListProps {
  relationships: Relationship[];
  perspectivePersonId: string;
  people: Person[];
  /** ID of the relationship currently being edited (highlighted). */
  editingRelId?: string | null;
  /** Called to start editing a relationship. If omitted, edit buttons are hidden. */
  onEdit?: (rel: Relationship) => void;
  /** Called to delete a relationship. */
  onDelete: (relId: string) => void | Promise<void>;
}

export default function RelationshipList({
  relationships,
  perspectivePersonId,
  people,
  editingRelId,
  onEdit,
  onDelete,
}: RelationshipListProps) {
  if (relationships.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide">
        Relationships
      </p>
      {relationships.map(rel => {
        const otherId =
          rel.personAId === perspectivePersonId ? rel.personBId : rel.personAId;
        const meta = REL_META[rel.type];
        const roleLabel = getRoleLabel(rel, perspectivePersonId);
        const isEditing = editingRelId === rel.id;

        return (
          <div
            key={rel.id}
            className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
              isEditing
                ? 'border-blue-300 dark:border-blue-600 bg-blue-50 dark:bg-blue-900/30'
                : 'border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: meta.color }}
              />
              <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                <span className="font-medium">{roleLabel}</span>{' '}
                {getName(otherId, people)}
                {rel.year && (
                  <span className="text-gray-400 dark:text-gray-500 ml-1">({rel.year})</span>
                )}
              </span>
            </div>
            <div className="flex gap-1 shrink-0 ml-2">
              {onEdit && (
                <button
                  onClick={() => onEdit(rel)}
                  className="p-1.5 text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded"
                  title="Edit"
                >
                  <Edit2 size={13} />
                </button>
              )}
              <button
                onClick={() => onDelete(rel.id)}
                className="p-1.5 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40 rounded"
                title="Remove"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
