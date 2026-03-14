export interface Person {
  id: string;
  name: string;
  birthYear: string;
  deathYear: string;
  notes: string;
}

export type RelType =
  | 'married'
  | 'divorced'
  | 'adopted'
  | 'sibling'
  | 'partner'
  | 'father'
  | 'mother';

export interface Relationship {
  id: string;
  personAId: string;
  personBId: string;
  type: RelType;
  year: string;
  notes: string;
}

export type ModalTab = 'details' | 'relationships';

export interface PersonFormData {
  name: string;
  birthYear: string;
  deathYear: string;
  notes: string;
}

export interface RelFormData {
  personBId: string;
  type: RelType;
  /** When true, swap personA/personB: the selected person becomes the actor. */
  inverse: boolean;
  year: string;
  notes: string;
}
