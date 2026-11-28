/*
# Create saved kit designs for the KNEAN customizer

1. New Tables
- `saved_kit_designs`
- `id` (uuid, primary key)
- `name` (text, design name)
- `kit_type` (text, selected jersey or kit type)
- `configuration` (jsonb, colors, pattern, logo, personalization, and view settings)
- `created_at` (timestamptz, creation timestamp)
- `updated_at` (timestamptz, last update timestamp)

2. Security
- Enable row level security on `saved_kit_designs`.
- Grant CRUD access to anon and authenticated because this app has no sign-in screen and designs are intentionally shared in this single-tenant experience.
- Add separate policies for select, insert, update, and delete.

3. Important Notes
- Design configuration is stored as JSON so new customization controls can be added without destructive schema changes.
- No account data or private user identifiers are stored.
*/

CREATE TABLE IF NOT EXISTS public.saved_kit_designs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kit_type text NOT NULL,
  configuration jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.saved_kit_designs ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_kit_designs TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read saved kit designs" ON public.saved_kit_designs;
CREATE POLICY "Public can read saved kit designs"
ON public.saved_kit_designs FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can create saved kit designs" ON public.saved_kit_designs;
CREATE POLICY "Public can create saved kit designs"
ON public.saved_kit_designs FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update saved kit designs" ON public.saved_kit_designs;
CREATE POLICY "Public can update saved kit designs"
ON public.saved_kit_designs FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can delete saved kit designs" ON public.saved_kit_designs;
CREATE POLICY "Public can delete saved kit designs"
ON public.saved_kit_designs FOR DELETE
TO anon, authenticated
USING (true);