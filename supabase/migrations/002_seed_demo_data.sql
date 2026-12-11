-- BharatJobs Demo Seed Data (22 sample jobs across Indian cities)
-- All demo companies and job listings are explicitly flagged is_demo = TRUE.

INSERT INTO public.job_categories (slug, name, description) VALUES
  ('software-development', 'Software Development', 'General software engineering and product roles'),
  ('android-development', 'Android Development', 'Native Kotlin, Jetpack Compose, and mobile roles'),
  ('frontend-development', 'Frontend Development', 'React, Next.js, TypeScript, and UI engineering'),
  ('backend-development', 'Backend Development', 'Node.js, Python, Java, Go, and distributed APIs'),
  ('full-stack', 'Full Stack', 'End-to-end web application development'),
  ('data-ai', 'Data & AI/ML', 'Data analysis, BI, machine learning, and NLP'),
  ('qa-testing', 'QA & Testing', 'Manual, automation, and API quality engineering')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.companies (name, city, state, description, is_demo) VALUES
  ('Tirumala TechLabs (Demo)', 'Tirupati', 'Andhra Pradesh', 'Hyperlocal mobile and civic-tech engineering studio.', TRUE),
  ('Krishna Valley Digital (Demo)', 'Vijayawada', 'Andhra Pradesh', 'AgriTech and merchant fintech solutions.', TRUE),
  ('Vizag Harbour Systems (Demo)', 'Visakhapatnam', 'Andhra Pradesh', 'Port logistics and supply-chain cloud software.', TRUE),
  ('Deccan CloudWorks (Demo)', 'Hyderabad', 'Telangana', 'Vernacular SaaS and enterprise cloud platforms.', TRUE),
  ('Nandi WebCraft (Demo)', 'Bengaluru', 'Karnataka', 'Modern B2B web dashboards and developer tooling.', TRUE),
  ('Coromandel SoftTech (Demo)', 'Chennai', 'Tamil Nadu', 'EdTech platforms for engineering colleges.', TRUE),
  ('Kovai QualityWorks (Demo)', 'Coimbatore', 'Tamil Nadu', 'Healthcare QA automation and reliability services.', TRUE),
  ('Mysuru Heritage Tech (Demo)', 'Mysuru', 'Karnataka', 'Regional commerce and tourism APIs.', TRUE),
  ('Malabar PixelWorks (Demo)', 'Kochi', 'Kerala', 'Infopark SME digital transformation studio.', TRUE),
  ('Sahyadri Digital (Demo)', 'Pune', 'Maharashtra', 'Manufacturing MSME SaaS suite.', TRUE),
  ('PinkCity Mobility (Demo)', 'Jaipur', 'Rajasthan', 'Hyperlocal transit and mobility apps.', TRUE),
  ('Malwa Insights (Demo)', 'Indore', 'Madhya Pradesh', 'E-commerce analytics and forecasting.', TRUE)
ON CONFLICT (name) DO NOTHING;
