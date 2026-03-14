-- ============================================================================
-- Seed data for Branchio family tree
-- Run with: npx supabase db reset
-- ============================================================================

-- People
INSERT INTO people (id, name, birth_year, death_year, notes) VALUES
  ('aaaaaaaa-0001-4000-8000-000000000001', 'James Smith',     '1940', '2010', 'Family patriarch'),
  ('aaaaaaaa-0002-4000-8000-000000000002', 'Margaret Smith',  '1942', '',     'Family matriarch'),
  ('aaaaaaaa-0003-4000-8000-000000000003', 'Robert Smith',    '1965', '',     'Eldest son'),
  ('aaaaaaaa-0004-4000-8000-000000000004', 'Susan Miller',    '1967', '',     'Robert''s wife'),
  ('aaaaaaaa-0005-4000-8000-000000000005', 'Patricia Smith',  '1968', '',     'Younger daughter'),
  ('aaaaaaaa-0006-4000-8000-000000000006', 'Emily Smith',     '1990', '',     'Robert and Susan''s daughter'),
  ('aaaaaaaa-0007-4000-8000-000000000007', 'Michael Smith',   '1993', '',     'Robert and Susan''s son'),
  ('aaaaaaaa-0008-4000-8000-000000000008', 'David Chen',      '1966', '',     'Patricia''s partner'),
  ('aaaaaaaa-0009-4000-8000-000000000009', 'Lily Chen-Smith', '1995', '',     'Adopted by Patricia and David');

-- Relationships
INSERT INTO relationships (id, person_a_id, person_b_id, type, year, notes) VALUES
  -- James & Margaret married
  ('bbbbbbbb-0001-4000-8000-000000000001', 'aaaaaaaa-0001-4000-8000-000000000001', 'aaaaaaaa-0002-4000-8000-000000000002', 'married', '1963', ''),
  -- James is father of Robert
  ('bbbbbbbb-0002-4000-8000-000000000002', 'aaaaaaaa-0001-4000-8000-000000000001', 'aaaaaaaa-0003-4000-8000-000000000003', 'father',  '',     ''),
  -- Margaret is mother of Robert
  ('bbbbbbbb-0003-4000-8000-000000000003', 'aaaaaaaa-0002-4000-8000-000000000002', 'aaaaaaaa-0003-4000-8000-000000000003', 'mother',  '',     ''),
  -- James is father of Patricia
  ('bbbbbbbb-0004-4000-8000-000000000004', 'aaaaaaaa-0001-4000-8000-000000000001', 'aaaaaaaa-0005-4000-8000-000000000005', 'father',  '',     ''),
  -- Margaret is mother of Patricia
  ('bbbbbbbb-0005-4000-8000-000000000005', 'aaaaaaaa-0002-4000-8000-000000000002', 'aaaaaaaa-0005-4000-8000-000000000005', 'mother',  '',     ''),
  -- Robert & Susan married
  ('bbbbbbbb-0006-4000-8000-000000000006', 'aaaaaaaa-0003-4000-8000-000000000003', 'aaaaaaaa-0004-4000-8000-000000000004', 'married', '1989', ''),
  -- Robert is father of Emily
  ('bbbbbbbb-0007-4000-8000-000000000007', 'aaaaaaaa-0003-4000-8000-000000000003', 'aaaaaaaa-0006-4000-8000-000000000006', 'father',  '',     ''),
  -- Susan is mother of Emily
  ('bbbbbbbb-0008-4000-8000-000000000008', 'aaaaaaaa-0004-4000-8000-000000000004', 'aaaaaaaa-0006-4000-8000-000000000006', 'mother',  '',     ''),
  -- Robert is father of Michael
  ('bbbbbbbb-0009-4000-8000-000000000009', 'aaaaaaaa-0003-4000-8000-000000000003', 'aaaaaaaa-0007-4000-8000-000000000007', 'father',  '',     ''),
  -- Susan is mother of Michael
  ('bbbbbbbb-0010-4000-8000-000000000010', 'aaaaaaaa-0004-4000-8000-000000000004', 'aaaaaaaa-0007-4000-8000-000000000007', 'mother',  '',     ''),
  -- Patricia & David partners
  ('bbbbbbbb-0011-4000-8000-000000000011', 'aaaaaaaa-0005-4000-8000-000000000005', 'aaaaaaaa-0008-4000-8000-000000000008', 'partner', '2000', ''),
  -- David adopted Lily
  ('bbbbbbbb-0012-4000-8000-000000000012', 'aaaaaaaa-0008-4000-8000-000000000008', 'aaaaaaaa-0009-4000-8000-000000000009', 'adopted', '1998', 'Adopted from China'),
  -- Robert & Patricia are siblings
  ('bbbbbbbb-0013-4000-8000-000000000013', 'aaaaaaaa-0003-4000-8000-000000000003', 'aaaaaaaa-0005-4000-8000-000000000005', 'sibling', '',     '');
