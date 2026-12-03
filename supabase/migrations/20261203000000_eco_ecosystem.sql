-- ECO AI Skills Development, Employment & Income-Generation Ecosystem Schema
-- Preserves all existing ZimHustle tables and extends with Learn & Earn, Skills Passport, Employer Hub & Wallet.

CREATE TABLE IF NOT EXISTS public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  skill_name text NOT NULL,
  category text NOT NULL CHECK (category IN ('digital', 'business', 'practical', 'professional')),
  difficulty text NOT NULL DEFAULT 'Beginner',
  estimated_hours integer NOT NULL DEFAULT 4,
  xp_reward integer NOT NULL DEFAULT 150,
  is_premium boolean NOT NULL DEFAULT false,
  price_usd numeric(10,2) NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.course_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  course_slug text NOT NULL,
  completed_lesson_ids text[] NOT NULL DEFAULT '{}',
  quiz_score integer,
  quiz_passed boolean NOT NULL DEFAULT false,
  project_submission text,
  project_passed boolean NOT NULL DEFAULT false,
  ai_feedback jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, course_slug)
);

CREATE TABLE IF NOT EXISTS public.user_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  skill_name text NOT NULL,
  category text NOT NULL,
  level integer NOT NULL DEFAULT 1 CHECK (level BETWEEN 1 AND 6),
  assessment_score integer,
  project_verified boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, skill_name)
);

CREATE TABLE IF NOT EXISTS public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  course_slug text NOT NULL,
  course_title text NOT NULL,
  skill_name text NOT NULL,
  score integer NOT NULL,
  verification_code text UNIQUE NOT NULL,
  ai_summary text,
  issued_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  badge_id text NOT NULL,
  badge_name text NOT NULL,
  awarded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, badge_id)
);

CREATE TABLE IF NOT EXISTS public.employer_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL,
  company_name text NOT NULL,
  industry text,
  city text,
  website text,
  description text,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL,
  applicant_id uuid NOT NULL,
  cover_note text,
  proposed_rate numeric(10,2),
  status text NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'shortlisted', 'invited', 'hired', 'completed')),
  ai_match_score integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tx_type text NOT NULL,
  title text NOT NULL,
  counterparty text,
  amount numeric(10,2) NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  method text NOT NULL DEFAULT 'EcoCash',
  status text NOT NULL DEFAULT 'pending',
  provider_reference text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.platform_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid,
  target_type text NOT NULL,
  target_id text NOT NULL,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Courses are readable by everyone" ON public.courses FOR SELECT USING (true);
CREATE POLICY "Users manage own enrollments" ON public.course_enrollments FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "User skills viewable publicly" ON public.user_skills FOR SELECT USING (true);
CREATE POLICY "Users update own skills" ON public.user_skills FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Certificates viewable publicly" ON public.certificates FOR SELECT USING (true);
CREATE POLICY "Users insert own certificates" ON public.certificates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Achievements viewable publicly" ON public.achievements FOR SELECT USING (true);
CREATE POLICY "Employer profiles viewable publicly" ON public.employer_profiles FOR SELECT USING (true);
CREATE POLICY "Employers manage own profile" ON public.employer_profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own wallet transactions" ON public.wallet_transactions FOR ALL USING (auth.uid() = user_id);
