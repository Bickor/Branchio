import React from 'react';
import type { Person, RelFormData } from '@/app/types';
import { DIRECTED_REL_CHOICES } from '@/app/constants';
import { Save } from 'lucide-react';

interface RelationshipFormProps {
  form: RelFormData;
  onChange: (form: RelFormData) => void;
  onSubmit: () => void;
  availablePeople: Person[];
  /** Whether this is editing an existing relationship vs adding a new one. */
  isEditing?: boolean;
  /** Called when editing is cancelled (only shown when isEditing is true). */
  onCancelEdit?: () => void;
}

/** Build the composite key from a RelFormData. */
function toKey(form: RelFormData): string {
  return form.inverse ? `${form.type}:inverse` : form.type;
}

export default function RelationshipForm({
  form,
  onChange,
  onSubmit,
  availablePeople,
  isEditing = false,
  onCancelEdit,
}: RelationshipFormProps) {
  const selectedChoice = DIRECTED_REL_CHOICES.find(c => c.key === toKey(form));
  const targetLabel = selectedChoice?.targetLabel ?? 'With';

  const handleTypeChange = (key: string) => {
    const choice = DIRECTED_REL_CHOICES.find(c => c.key === key);
    if (!choice) return;
    onChange({ ...form, type: choice.relType, inverse: choice.inverse });
  };

  return (
    <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
      <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-3">
        {isEditing ? 'Edit relationship' : 'Add relationship'}
      </p>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
          <select
            value={toKey(form)}
            onChange={e => handleTypeChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {DIRECTED_REL_CHOICES.map(choice => (
              <option key={choice.key} value={choice.key}>
                {choice.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {targetLabel}
          </label>
          <select
            value={form.personBId}
            onChange={e => onChange({ ...form, personBId: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">&mdash; select a person &mdash;</option>
            {availablePeople.map(p => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Year (optional)
          </label>
          <input
            type="text"
            value={form.year}
            placeholder="e.g. 1985"
            onChange={e => onChange({ ...form, year: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Notes (optional)
          </label>
          <textarea
            value={form.notes}
            rows={2}
            onChange={e => onChange({ ...form, notes: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Any additional context..."
          />
        </div>
        <div className="flex gap-3">
          <button
            onClick={onSubmit}
            disabled={!form.personBId}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Save size={16} /> {isEditing ? 'Update' : 'Add'}
          </button>
          {isEditing && onCancelEdit && (
            <button
              onClick={onCancelEdit}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition text-sm"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
