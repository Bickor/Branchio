'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Person, Relationship, PersonFormData, RelFormData } from '@/app/types';
import { supabase } from '@/app/lib/supabase';
import { personFromRow, relationshipFromRow } from '@/app/lib/mappers';
import type { PersonRow, RelationshipRow } from '@/app/lib/mappers';
import { validateParentRelationship } from '@/app/utils/treeHelpers';
import { useToast } from '@/app/hooks/useToast';

export function useFamilyTree() {
  const [people, setPeople] = useState<Person[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { addToast } = useToast();

  // ── Initial load ────────────────────────────────────────────────────────

  useEffect(() => {
    async function load() {
      const [{ data: pRows, error: pErr }, { data: rRows, error: rErr }] =
        await Promise.all([
          supabase.from('people').select('*').order('created_at'),
          supabase.from('relationships').select('*').order('created_at'),
        ]);

      if (pErr) {
        console.error('Error loading people:', pErr);
        setLoadError('Failed to load family data. Is Supabase running?');
      }
      if (rErr) {
        console.error('Error loading relationships:', rErr);
        if (!pErr) setLoadError('Failed to load relationships.');
      }

      setPeople((pRows as PersonRow[] | null)?.map(personFromRow) ?? []);
      setRelationships(
        (rRows as RelationshipRow[] | null)?.map(relationshipFromRow) ?? [],
      );
      setLoading(false);
    }
    load();
  }, []);

  // ── People CRUD ─────────────────────────────────────────────────────────

  const addPerson = useCallback(
    async (form: PersonFormData): Promise<string | null> => {
      if (!form.name.trim()) return null;

      const { data, error } = await supabase
        .from('people')
        .insert({
          name: form.name,
          birth_year: form.birthYear,
          death_year: form.deathYear,
          notes: form.notes,
        })
        .select()
        .single();

      if (error || !data) {
        console.error('Error adding person:', error);
        addToast('error', 'Failed to add person. Please try again.');
        return null;
      }

      const newPerson = personFromRow(data as PersonRow);
      setPeople(prev => [...prev, newPerson]);
      addToast('success', `Added ${newPerson.name}.`);
      return newPerson.id;
    },
    [addToast],
  );

  const updatePerson = useCallback(
    async (personId: string, form: PersonFormData): Promise<Person | null> => {
      if (!form.name.trim()) return null;

      const { data, error } = await supabase
        .from('people')
        .update({
          name: form.name,
          birth_year: form.birthYear,
          death_year: form.deathYear,
          notes: form.notes,
        })
        .eq('id', personId)
        .select()
        .single();

      if (error || !data) {
        console.error('Error updating person:', error);
        addToast('error', 'Failed to update person. Please try again.');
        return null;
      }

      const updated = personFromRow(data as PersonRow);
      setPeople(prev => prev.map(p => (p.id === personId ? updated : p)));
      addToast('success', `Updated ${updated.name}.`);
      return updated;
    },
    [addToast],
  );

  const deletePerson = useCallback(async (personId: string): Promise<void> => {
    const { error } = await supabase.from('people').delete().eq('id', personId);

    if (error) {
      console.error('Error deleting person:', error);
      addToast('error', 'Failed to delete person. Please try again.');
      return;
    }

    // CASCADE in DB removes relationships, update local state too
    setPeople(prev => prev.filter(p => p.id !== personId));
    setRelationships(prev =>
      prev.filter(r => r.personAId !== personId && r.personBId !== personId),
    );
    addToast('success', 'Person deleted.');
  }, [addToast]);

  // ── Relationship CRUD ───────────────────────────────────────────────────

  const addRelationship = useCallback(
    async (personAId: string, form: RelFormData): Promise<boolean> => {
      if (!form.personBId) return false;

      // Validate locally first (reads current state)
      const error = validateParentRelationship(
        form.type,
        form.personBId,
        relationships,
      );
      if (error) {
        addToast('error', error);
        return false;
      }

      const { data, error: dbErr } = await supabase
        .from('relationships')
        .insert({
          person_a_id: personAId,
          person_b_id: form.personBId,
          type: form.type,
          year: form.year,
          notes: form.notes,
        })
        .select()
        .single();

      if (dbErr || !data) {
        console.error('Error adding relationship:', dbErr);
        addToast('error', 'Failed to add relationship. Please try again.');
        return false;
      }

      const newRel = relationshipFromRow(data as RelationshipRow);
      setRelationships(prev => [...prev, newRel]);
      addToast('success', 'Relationship added.');
      return true;
    },
    [relationships, addToast],
  );

  const updateRelationship = useCallback(
    async (
      relId: string,
      personAId: string,
      form: RelFormData,
    ): Promise<boolean> => {
      if (!form.personBId) return false;

      const error = validateParentRelationship(
        form.type,
        form.personBId,
        relationships,
        relId,
      );
      if (error) {
        addToast('error', error);
        return false;
      }

      const { data, error: dbErr } = await supabase
        .from('relationships')
        .update({
          person_a_id: personAId,
          person_b_id: form.personBId,
          type: form.type,
          year: form.year,
          notes: form.notes,
        })
        .eq('id', relId)
        .select()
        .single();

      if (dbErr || !data) {
        console.error('Error updating relationship:', dbErr);
        addToast('error', 'Failed to update relationship. Please try again.');
        return false;
      }

      const updated = relationshipFromRow(data as RelationshipRow);
      setRelationships(prev => prev.map(r => (r.id === relId ? updated : r)));
      addToast('success', 'Relationship updated.');
      return true;
    },
    [relationships, addToast],
  );

  const deleteRelationship = useCallback(
    async (relId: string): Promise<void> => {
      const { error } = await supabase
        .from('relationships')
        .delete()
        .eq('id', relId);

      if (error) {
        console.error('Error deleting relationship:', error);
        addToast('error', 'Failed to delete relationship. Please try again.');
        return;
      }

      setRelationships(prev => prev.filter(r => r.id !== relId));
      addToast('success', 'Relationship deleted.');
    },
    [addToast],
  );

  return {
    people,
    relationships,
    loading,
    loadError,
    addPerson,
    updatePerson,
    deletePerson,
    addRelationship,
    updateRelationship,
    deleteRelationship,
  };
}
