-- ============================================================================
-- Branchio: Initial schema
-- Migration: 00001_init
-- ============================================================================

-- ── Tables ──────────────────────────────────────────────────────────────────

CREATE TABLE people (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL CHECK (char_length(name) > 0),
  birth_year  TEXT NOT NULL DEFAULT '',
  death_year  TEXT NOT NULL DEFAULT '',
  notes       TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE relationships (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_a_id  UUID NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  person_b_id  UUID NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  type         TEXT NOT NULL CHECK (type IN ('married', 'divorced', 'adopted', 'sibling', 'partner', 'father', 'mother')),
  year         TEXT NOT NULL DEFAULT '',
  notes        TEXT NOT NULL DEFAULT '',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Prevent duplicate relationships between same pair with same type
  CONSTRAINT unique_relationship UNIQUE (person_a_id, person_b_id, type),
  -- Prevent self-relationships
  CONSTRAINT no_self_relationship CHECK (person_a_id != person_b_id)
);

-- ── Indexes ─────────────────────────────────────────────────────────────────

CREATE INDEX idx_relationships_person_a ON relationships(person_a_id);
CREATE INDEX idx_relationships_person_b ON relationships(person_b_id);

-- ── Auto-update updated_at ──────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER people_updated_at
  BEFORE UPDATE ON people
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER relationships_updated_at
  BEFORE UPDATE ON relationships
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Row Level Security ──────────────────────────────────────────────────────
-- Open access for now (no auth). Lock down when auth is added.

ALTER TABLE people ENABLE ROW LEVEL SECURITY;
ALTER TABLE relationships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to people" ON people
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all access to relationships" ON relationships
  FOR ALL USING (true) WITH CHECK (true);
