import React from 'react';
import type { Person, Relationship } from '@/app/types';
import { REL_META } from '@/app/constants';
import { getChildren, getPersonRelationships, getName, getRoleLabel } from '@/app/utils/treeHelpers';
import { Edit2 } from 'lucide-react';

interface PersonCardProps {
  person: Person;
  people: Person[];
  relationships: Relationship[];
  level?: number;
  onEdit: (person: Person) => void;
}

export default function PersonCard({
  person,
  people,
  relationships,
  level = 0,
  onEdit,
}: PersonCardProps) {
  const children = getChildren(person.id, people, relationships);
  const rels = getPersonRelationships(person.id, relationships);

  return (
    <div className="mb-4">
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border-l-4 border-blue-500"
        style={{ marginLeft: `${level * 40}px` }}
      >
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{person.name}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {person.birthYear && `b. ${person.birthYear}`}
              {person.deathYear && ` - d. ${person.deathYear}`}
            </p>
            {person.notes && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{person.notes}</p>
            )}
            {rels.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {rels.map(rel => {
                  const otherId =
                    rel.personAId === person.id ? rel.personBId : rel.personAId;
                  const meta = REL_META[rel.type];
                  const roleLabel = getRoleLabel(rel, person.id);
                  return (
                    <span
                      key={rel.id}
                      className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        backgroundColor: meta.color + '22',
                        color: meta.color,
                      }}
                    >
                      {roleLabel} {getName(otherId, people)}
                      {rel.year && ` (${rel.year})`}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
          <button
            onClick={() => onEdit(person)}
            className="ml-2 p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded shrink-0"
            title="Edit"
          >
            <Edit2 size={16} />
          </button>
        </div>
      </div>
      {children.length > 0 && (
        <div className="mt-2">
          {children.map(child => (
            <PersonCard
              key={child.id}
              person={child}
              people={people}
              relationships={relationships}
              level={level + 1}
              onEdit={onEdit}
            />
          ))}
        </div>
      )}
    </div>
  );
}
