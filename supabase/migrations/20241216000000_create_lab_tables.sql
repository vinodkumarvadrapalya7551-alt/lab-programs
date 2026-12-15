-- Create lab_programs table
CREATE TABLE IF NOT EXISTS lab_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  program_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE lab_programs ENABLE ROW LEVEL SECURITY;

-- Policies for lab_programs
CREATE POLICY "Public read access" ON lab_programs FOR SELECT USING (true);
CREATE POLICY "Authenticated insert" ON lab_programs FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated update own" ON lab_programs FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated delete own" ON lab_programs FOR DELETE USING (auth.role() = 'authenticated');

-- Create lab_pdfs table
CREATE TABLE IF NOT EXISTS lab_pdfs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE lab_pdfs ENABLE ROW LEVEL SECURITY;

-- Policies for lab_pdfs
CREATE POLICY "Public read" ON lab_pdfs FOR SELECT USING (true);
CREATE POLICY "Authenticated insert" ON lab_pdfs FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated delete own" ON lab_pdfs FOR DELETE USING (auth.role() = 'authenticated');

-- Create storage bucket for PDFs
INSERT INTO storage.buckets (id, name, public) 
VALUES ('lab-pdfs', 'lab-pdfs', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for lab-pdfs bucket
CREATE POLICY "Public read PDFs" ON storage.objects 
FOR SELECT USING (bucket_id = 'lab-pdfs');

CREATE POLICY "Authenticated upload PDFs" ON storage.objects 
FOR INSERT WITH CHECK (bucket_id = 'lab-pdfs' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated delete own PDFs" ON storage.objects 
FOR DELETE USING (bucket_id = 'lab-pdfs' AND auth.role() = 'authenticated');