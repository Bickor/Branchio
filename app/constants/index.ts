import type { RelType, PersonFormData, RelFormData } from '@/app/types';
import type { EdgeType } from '@/app/utils/graphLayout';

export const EMPTY_PERSON_FORM: PersonFormData = {
  name: '',
  birthYear: '',
  deathYear: '',
  notes: '',
};

export const EMPTY_REL_FORM: RelFormData = {
  personBId: '',
  type: 'married',
  inverse: false,
  year: '',
  notes: '',
};

export const REL_META: Record<EdgeType, { label: string; color: string; dash: string }> = {
  married:  { label: 'Married',  color: '#EC4899', dash: 'none' },
  divorced: { label: 'Divorced', color: '#F97316', dash: '6,3' },
  adopted:  { label: 'Adopted',  color: '#8B5CF6', dash: '4,4' },
  sibling:  { label: 'Sibling',  color: '#A78BFA', dash: '5,5' },
  partner:  { label: 'Partner',  color: '#06B6D4', dash: '8,3' },
  father:   { label: 'Father',   color: '#6366F1', dash: 'none' },
  mother:   { label: 'Mother',   color: '#D946EF', dash: 'none' },
  parent:   { label: 'Parent',   color: '#6366F1', dash: 'none' },
};

export const PARENT_TYPES: RelType[] = ['father', 'mother'];

/** Relationship types selectable by the user (excludes the graph-only 'parent' merge type). */
export const USER_REL_TYPES: RelType[] = ['married', 'divorced', 'adopted', 'sibling', 'partner', 'father', 'mother'];

/**
 * Directed relationship choices for the relationship dropdown.
 * Each entry maps a user-friendly label to a RelType + direction.
 * When `inverse` is true, the selected person becomes personA (the actor)
 * and the current/new person becomes personB (the target).
 */
export interface DirectedRelChoice {
  /** Composite key: `${type}` or `${type}:inverse` */
  key: string;
  /** User-facing label */
  label: string;
  /** The stored relationship type */
  relType: RelType;
  /** If true, swap personA and personB when storing */
  inverse: boolean;
  /** Label for the person picker (e.g. "Child", "Parent") */
  targetLabel: string;
}

export const DIRECTED_REL_CHOICES: DirectedRelChoice[] = [
  // Symmetric relationships (no direction)
  { key: 'married',       label: 'Married to',       relType: 'married',  inverse: false, targetLabel: 'With' },
  { key: 'partner',       label: 'Partner of',       relType: 'partner',  inverse: false, targetLabel: 'With' },
  { key: 'sibling',       label: 'Sibling of',       relType: 'sibling',  inverse: false, targetLabel: 'With' },
  { key: 'divorced',      label: 'Divorced from',    relType: 'divorced', inverse: false, targetLabel: 'With' },
  // This person is parent of selected person
  { key: 'father',        label: 'Father of',        relType: 'father',   inverse: false, targetLabel: 'Child' },
  { key: 'mother',        label: 'Mother of',        relType: 'mother',   inverse: false, targetLabel: 'Child' },
  { key: 'adopted',       label: 'Adoptive parent of', relType: 'adopted', inverse: false, targetLabel: 'Child' },
  // This person is child of selected person (inverse: selected person becomes personA)
  { key: 'father:inverse', label: 'Son/Daughter of (father)', relType: 'father', inverse: true, targetLabel: 'Father' },
  { key: 'mother:inverse', label: 'Son/Daughter of (mother)', relType: 'mother', inverse: true, targetLabel: 'Mother' },
  { key: 'adopted:inverse', label: 'Adopted by',              relType: 'adopted', inverse: true, targetLabel: 'Adoptive parent' },
];
