CREATE TABLE public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  internship_id uuid NOT NULL REFERENCES public.internships(id) ON DELETE CASCADE,
  cover_note text NOT NULL DEFAULT '' CHECK (char_length(cover_note) <= 1000),
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','withdrawn')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, internship_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.applications TO authenticated;
GRANT ALL ON public.applications TO service_role;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own applications read" ON public.applications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own applications insert" ON public.applications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.internships i WHERE i.id = internship_id AND i.is_published));
CREATE POLICY "Own applications update" ON public.applications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own applications delete" ON public.applications FOR DELETE TO authenticated USING (auth.uid() = user_id);