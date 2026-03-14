#!/usr/bin/env bash
set -e

# ── Configuration ────────────────────────────────────────────────────────────
# Default seed: supabase/seeds/custom.sql (gitignored, personal data)
# Falls back to: supabase/seed.sql (Smith family demo, tracked in git)
#
# Override with:  SEED=supabase/seed.sql npm run setup
# ─────────────────────────────────────────────────────────────────────────────

SEED_FILE="${SEED:-supabase/seeds/custom.sql}"

echo "==> Installing dependencies..."
npm install

echo ""
echo "==> Starting Supabase (Docker)..."
npx supabase start

echo ""
echo "==> Applying migrations (skipping default seed)..."
npx supabase db reset --no-seed

echo ""
echo "==> Seeding database with: $SEED_FILE"
if [ ! -f "$SEED_FILE" ]; then
  echo "    ERROR: Seed file not found: $SEED_FILE"
  echo "    Falling back to default: supabase/seed.sql"
  SEED_FILE="supabase/seed.sql"
fi
docker exec -i supabase_db_Branchio psql -U postgres -d postgres < "$SEED_FILE"

echo ""
echo "==> Starting Next.js dev server..."
echo "    App:    http://localhost:3000"
echo "    Studio: http://127.0.0.1:54323"
echo ""
echo "    Seed:   $SEED_FILE"
echo ""
exec npm run dev
