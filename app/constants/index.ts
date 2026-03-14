import type { RelType, PersonFormData, RelFormData } from '@/app/types';
import type { EdgeType } from '@/app/utils/graphLayout';

export const PEOPLE_KEY = 'family-tree-data';
export const RELS_KEY = 'family-tree-rels';

export const EMPTY_PERSON_FORM: PersonFormData = {
  name: '',
  birthYear: '',
  deathYear: '',
  notes: '',
};

export const EMPTY_REL_FORM: RelFormData = {
  personBId: '',
  type: 'married',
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
