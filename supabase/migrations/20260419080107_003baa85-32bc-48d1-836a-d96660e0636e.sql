
-- ============ PORTFOLIO ITEMS ============
CREATE TABLE public.portfolio_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  link_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Portfolio viewable by everyone"
  ON public.portfolio_items FOR SELECT USING (true);

CREATE POLICY "Users insert own portfolio"
  ON public.portfolio_items FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own portfolio"
  ON public.portfolio_items FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users delete own portfolio"
  ON public.portfolio_items FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_portfolio_items_updated_at
  BEFORE UPDATE ON public.portfolio_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_portfolio_items_user ON public.portfolio_items(user_id);

-- ============ ROLES SYSTEM ============
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users view own roles"
  ON public.user_roles FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins view all roles"
  ON public.user_roles FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins manage roles"
  ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ ADMIN VIEW POLICIES ============
CREATE POLICY "Admins view all profiles"
  ON public.profiles FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins view all job_requests"
  ON public.job_requests FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins view all bids"
  ON public.bids FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins view all payments"
  ON public.payments FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins view all services"
  ON public.services FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- ============ REFERRALS ============
ALTER TABLE public.profiles ADD COLUMN referral_code TEXT UNIQUE;

CREATE OR REPLACE FUNCTION public.generate_referral_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  code TEXT;
  attempts INT := 0;
BEGIN
  LOOP
    code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.profiles WHERE referral_code = code);
    attempts := attempts + 1;
    IF attempts > 10 THEN EXIT; END IF;
  END LOOP;
  RETURN code;
END;
$$;

UPDATE public.profiles SET referral_code = public.generate_referral_code() WHERE referral_code IS NULL;

CREATE TABLE public.referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL,
  referred_user_id UUID NOT NULL UNIQUE,
  code_used TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own referrals"
  ON public.referrals FOR SELECT
  USING (auth.uid() = referrer_id OR auth.uid() = referred_user_id);

CREATE POLICY "Admins view all referrals"
  ON public.referrals FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- Update handle_new_user to generate referral code & record referral
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_referral_code TEXT;
  v_referrer_id UUID;
BEGIN
  v_referral_code := public.generate_referral_code();

  INSERT INTO public.profiles (user_id, full_name, worker_type, referral_code)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'worker_type', 'buyer'),
    v_referral_code
  );

  -- Track referral if a code was used
  IF NEW.raw_user_meta_data->>'referred_by' IS NOT NULL THEN
    SELECT user_id INTO v_referrer_id FROM public.profiles
    WHERE referral_code = upper(NEW.raw_user_meta_data->>'referred_by') LIMIT 1;
    IF v_referrer_id IS NOT NULL AND v_referrer_id <> NEW.id THEN
      INSERT INTO public.referrals (referrer_id, referred_user_id, code_used)
      VALUES (v_referrer_id, NEW.id, upper(NEW.raw_user_meta_data->>'referred_by'));
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- ============ STORAGE: PORTFOLIO BUCKET ============
INSERT INTO storage.buckets (id, name, public) VALUES ('portfolio', 'portfolio', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Portfolio images are public"
  ON storage.objects FOR SELECT USING (bucket_id = 'portfolio');

CREATE POLICY "Users upload own portfolio images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'portfolio' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users update own portfolio images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'portfolio' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users delete own portfolio images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'portfolio' AND auth.uid()::text = (storage.foldername(name))[1]);
