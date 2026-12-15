CREATE TABLE public.lab_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  program_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.lab_programs ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.lab_programs TO anon, authenticated;

CREATE POLICY "Anyone can view lab programs"
  ON public.lab_programs
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can add lab programs"
  ON public.lab_programs
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE INDEX lab_programs_created_at_idx ON public.lab_programs (created_at DESC, id DESC);