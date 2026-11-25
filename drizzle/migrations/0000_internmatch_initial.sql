CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, name text NOT NULL DEFAULT '', college text NOT NULL DEFAULT '', course text NOT NULL DEFAULT '', year text NOT NULL DEFAULT '', skills text[] NOT NULL DEFAULT '{}', interests text[] NOT NULL DEFAULT '{}', work_type text NOT NULL DEFAULT 'Remote', location text NOT NULL DEFAULT '', stipend_min integer NOT NULL DEFAULT 0, stipend_max integer NOT NULL DEFAULT 30000, duration integer NOT NULL DEFAULT 3, github text NOT NULL DEFAULT '', linkedin text NOT NULL DEFAULT '', onboarded boolean NOT NULL DEFAULT false);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.profiles TO authenticated; GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profile_own ON public.profiles FOR ALL TO authenticated USING (auth.uid()=id) WITH CHECK(auth.uid()=id);
CREATE FUNCTION public.create_student_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN INSERT INTO public.profiles(id) VALUES(new.id); RETURN new; END; $$;
CREATE TRIGGER student_profile_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_student_profile();
CREATE TABLE public.internships (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company text NOT NULL, title text NOT NULL, domain text NOT NULL, location text NOT NULL, work_type text NOT NULL, stipend integer NOT NULL, duration integer NOT NULL, skills text[] NOT NULL, description text NOT NULL, deadline date NOT NULL DEFAULT '2027-01-15', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.internships TO anon,authenticated; GRANT ALL ON public.internships TO service_role;
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;
CREATE POLICY internship_public ON public.internships FOR SELECT TO anon,authenticated USING(true);
INSERT INTO public.internships(company,title,domain,location,work_type,stipend,duration,skills,description) VALUES
('Razorpay','Frontend Development Intern','Web Dev','Bengaluru','Hybrid',25000,6,ARRAY['React','JavaScript','HTML/CSS'],'Build delightful interfaces for digital payments alongside experienced product engineers.'),
('Swiggy','Product Design Intern','Design','Bengaluru','Hybrid',20000,3,ARRAY['Figma','UI/UX','Prototyping'],'Shape intuitive food discovery experiences through user research and thoughtful design.'),
('Groww','Data Analyst Intern','Data Science','Remote','Remote',18000,3,ARRAY['Python','SQL','Excel'],'Find actionable insights in financial product data and build clear dashboards.'),
('CRED','Marketing Intern','Marketing','Bengaluru','On-site',15000,3,ARRAY['Content Writing','Marketing','Excel'],'Support creative campaigns, audience research and performance reporting.'),
('Zomato','Backend Development Intern','Web Dev','Gurugram','Hybrid',30000,6,ARRAY['Python','SQL','Git'],'Help deliver reliable APIs for a large-scale food delivery platform.'),
('Meesho','Machine Learning Intern','AI/ML','Bengaluru','Hybrid',28000,6,ARRAY['Python','Machine Learning','SQL'],'Explore recommendation systems and evaluate machine learning experiments.'),
('Freshworks','Software Engineering Intern','Web Dev','Chennai','On-site',22000,6,ARRAY['JavaScript','React','Git'],'Develop customer-focused software with a collaborative engineering team.'),
('Canva','Visual Design Intern','Design','Remote','Remote',20000,3,ARRAY['Figma','Illustrator','UI/UX'],'Create visual assets and templates for a creative product team.'),
('Zerodha','Finance Research Intern','Finance','Bengaluru','Hybrid',15000,3,ARRAY['Excel','Finance','Research'],'Research markets and prepare accessible financial education reports.'),
('Unacademy','Content Writing Intern','Marketing','Remote','Remote',10000,3,ARRAY['Content Writing','Research'],'Create engaging educational content for college learners.'),
('PhonePe','Business Analyst Intern','Finance','Pune','Hybrid',20000,6,ARRAY['SQL','Excel','Finance'],'Analyze payment trends and help teams make data-driven decisions.'),
('Zoho','Full Stack Development Intern','Web Dev','Chennai','On-site',18000,6,ARRAY['React','JavaScript','SQL'],'Build and test web applications across frontend and backend services.'),
('Nykaa','Social Media Intern','Marketing','Mumbai','Hybrid',12000,3,ARRAY['Marketing','Content Writing','Figma'],'Plan engaging social content and track campaign performance.'),
('Postman','Developer Experience Intern','Web Dev','Remote','Remote',25000,4,ARRAY['JavaScript','Git','Content Writing'],'Create examples and documentation to improve developer workflows.'),
('Fractal','Data Science Intern','Data Science','Mumbai','Hybrid',25000,6,ARRAY['Python','SQL','Machine Learning'],'Work on analytical models and communicate business insights.'),
('boAt','Graphic Design Intern','Design','Delhi','On-site',12000,3,ARRAY['Figma','Illustrator'],'Design product campaign visuals and digital creative assets.'),
('Upstox','Financial Operations Intern','Finance','Mumbai','On-site',16000,4,ARRAY['Excel','Finance'],'Support reconciliations, reporting and financial operations.'),
('Dukaan','React Developer Intern','Web Dev','Remote','Remote',18000,3,ARRAY['React','JavaScript','HTML/CSS'],'Build storefront features for small businesses and merchants.');