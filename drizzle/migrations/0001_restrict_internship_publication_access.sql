ALTER TABLE public.internships ADD COLUMN is_published boolean NOT NULL DEFAULT false;
UPDATE public.internships SET is_published = true;
ALTER POLICY internship_public ON public.internships USING (is_published = true);
COMMENT ON COLUMN public.internships.is_published IS 'Only explicitly published listings are visible to visitors and students. New listings are private by default.';