import type { Person, Relationship } from '@/app/types';

// ── DB row types (snake_case, matching Supabase column names) ──────────────

export interface PersonRow {
  id: string;
  name: string;
  birth_year: string;
  death_year: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface RelationshipRow {
  id: string;
  person_a_id: string;
  person_b_id: string;
  type: string;
  year: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

// ── Mappers ────────────────────────────────────────────────────────────────

export function personFromRow(row: PersonRow): Person {
  return {
    id: row.id,
    name: row.name,
    birthYear: row.birth_year,
    deathYear: row.death_year,
    notes: row.notes,
  };
}

export function relationshipFromRow(row: RelationshipRow): Relationship {
  return {
    id: row.id,
    personAId: row.person_a_id,
    personBId: row.person_b_id,
    type: row.type as Relationship['type'],
    year: row.year,
    notes: row.notes,
  };
}
