import type { Person, Relationship, RelType } from '@/app/types';
import { PARENT_TYPES, REL_META } from '@/app/constants';

/** Get direct children of a parent (via father/mother relationships). */
export function getChildren(
  parentId: string,
  people: Person[],
  relationships: Relationship[],
): Person[] {
  return relationships
    .filter(r => PARENT_TYPES.includes(r.type) && r.personAId === parentId)
    .map(r => people.find(p => p.id === r.personBId))
    .filter((p): p is Person => p !== undefined);
}

/** People who have no parent relationship pointing to them. */
export function getRootPeople(
  people: Person[],
  relationships: Relationship[],
): Person[] {
  return people.filter(
    p => !relationships.some(r => PARENT_TYPES.includes(r.type) && r.personBId === p.id),
  );
}

/** Look up a person's name by ID (returns '?' if not found). */
export function getName(id: string, people: Person[]): string {
  return people.find(p => p.id === id)?.name ?? '?';
}

/** All relationships that include a given person. */
export function getPersonRelationships(
  personId: string,
  relationships: Relationship[],
): Relationship[] {
  return relationships.filter(
    r => r.personAId === personId || r.personBId === personId,
  );
}

/**
 * Compute the display label for a relationship from one person's perspective.
 * e.g. "Father of", "Adopted by", "Married", etc.
 */
export function getRoleLabel(rel: Relationship, perspectivePersonId: string): string {
  const meta = REL_META[rel.type];
  const isPersonA = rel.personAId === perspectivePersonId;

  switch (rel.type) {
    case 'adopted':
      return isPersonA ? 'Adoptive parent of' : 'Adopted by';
    case 'father':
      return isPersonA ? 'Father of' : 'Father';
    case 'mother':
      return isPersonA ? 'Mother of' : 'Mother';
    default:
      return meta.label;
  }
}

/**
 * Validate whether adding a parent relationship would create a duplicate.
 * A child can only have one father and one mother.
 */
export function validateParentRelationship(
  type: RelType,
  childId: string,
  relationships: Relationship[],
  excludeRelId?: string | null,
): string | null {
  if (type !== 'father' && type !== 'mother') return null;

  const duplicate = relationships.some(
    r => r.type === type && r.personBId === childId && r.id !== excludeRelId,
  );

  if (duplicate) {
    return `This person already has a ${type}. A child can only have one ${type}.`;
  }

  return null;
}
