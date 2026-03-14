'use client';

import { useState, useCallback } from 'react';
import type { Person, Relationship, PersonFormData, RelFormData } from '@/app/types';
import { PEOPLE_KEY, RELS_KEY } from '@/app/constants';
import { generateId } from '@/app/utils/ids';
import { validateParentRelationship } from '@/app/utils/treeHelpers';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    console.log('No existing data found for', key);
  }
  return fallback;
}

export function useFamilyTree() {
  const [people, setPeople] = useState<Person[]>(() =>
    loadFromStorage<Person[]>(PEOPLE_KEY, []),
  );
  const [relationships, setRelationships] = useState<Relationship[]>(() =>
    loadFromStorage<Relationship[]>(RELS_KEY, []),
  );

  // ── Persistence ──────────────────────────────────────────────────────────

  const saveAll = useCallback(
    (nextPeople: Person[], nextRels: Relationship[]) => {
      try {
        localStorage.setItem(PEOPLE_KEY, JSON.stringify(nextPeople));
        localStorage.setItem(RELS_KEY, JSON.stringify(nextRels));
      } catch (e) {
        console.error('Error saving:', e);
      }
    },
    [],
  );

  // ── People CRUD ──────────────────────────────────────────────────────────

  const addPerson = useCallback(
    (form: PersonFormData): string | null => {
      if (!form.name.trim()) return null;

      const newId = generateId();
      const newPerson: Person = {
        id: newId,
        name: form.name,
        birthYear: form.birthYear,
        deathYear: form.deathYear,
        notes: form.notes,
      };

      const nextPeople = [...people, newPerson];
      setPeople(nextPeople);
      saveAll(nextPeople, relationships);
      return newId;
    },
    [people, relationships, saveAll],
  );

  const updatePerson = useCallback(
    (personId: string, form: PersonFormData): Person | null => {
      if (!form.name.trim()) return null;

      let updatedPerson: Person | null = null;
      const nextPeople = people.map(p => {
        if (p.id === personId) {
          updatedPerson = {
            ...p,
            name: form.name,
            birthYear: form.birthYear,
            deathYear: form.deathYear,
            notes: form.notes,
          };
          return updatedPerson;
        }
        return p;
      });

      setPeople(nextPeople);
      saveAll(nextPeople, relationships);
      return updatedPerson;
    },
    [people, relationships, saveAll],
  );

  const deletePerson = useCallback(
    (personId: string) => {
      const nextPeople = people.filter(p => p.id !== personId);
      const nextRels = relationships.filter(
        r => r.personAId !== personId && r.personBId !== personId,
      );
      setPeople(nextPeople);
      setRelationships(nextRels);
      saveAll(nextPeople, nextRels);
    },
    [people, relationships, saveAll],
  );

  // ── Relationship CRUD ────────────────────────────────────────────────────

  const addRelationship = useCallback(
    (personAId: string, form: RelFormData): boolean => {
      if (!form.personBId) return false;

      const error = validateParentRelationship(form.type, form.personBId, relationships);
      if (error) {
        alert(error);
        return false;
      }

      const newRel: Relationship = {
        id: generateId(),
        personAId,
        personBId: form.personBId,
        type: form.type,
        year: form.year,
        notes: form.notes,
      };

      const nextRels = [...relationships, newRel];
      setRelationships(nextRels);
      saveAll(people, nextRels);
      return true;
    },
    [people, relationships, saveAll],
  );

  const updateRelationship = useCallback(
    (relId: string, personAId: string, form: RelFormData): boolean => {
      if (!form.personBId) return false;

      const error = validateParentRelationship(
        form.type,
        form.personBId,
        relationships,
        relId,
      );
      if (error) {
        alert(error);
        return false;
      }

      const nextRels = relationships.map(r =>
        r.id === relId
          ? {
              ...r,
              personAId,
              personBId: form.personBId,
              type: form.type,
              year: form.year,
              notes: form.notes,
            }
          : r,
      );

      setRelationships(nextRels);
      saveAll(people, nextRels);
      return true;
    },
    [people, relationships, saveAll],
  );

  const deleteRelationship = useCallback(
    (relId: string) => {
      const nextRels = relationships.filter(r => r.id !== relId);
      setRelationships(nextRels);
      saveAll(people, nextRels);
    },
    [people, relationships, saveAll],
  );

  return {
    people,
    relationships,
    addPerson,
    updatePerson,
    deletePerson,
    addRelationship,
    updateRelationship,
    deleteRelationship,
  };
}
