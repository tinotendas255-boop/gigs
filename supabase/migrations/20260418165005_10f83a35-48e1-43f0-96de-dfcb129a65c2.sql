
-- Add city + coords to services and profiles
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city TEXT;

CREATE INDEX IF NOT EXISTS idx_services_city ON public.services(city);

-- =========================
-- REVIEWS
-- =========================
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT CHECK (comment IS NULL OR char_length(comment) <= 1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (service_id, reviewer_id)
);
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reviews viewable by everyone" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Buyers create reviews" ON public.reviews FOR INSERT WITH CHECK (
  auth.uid() = reviewer_id AND auth.uid() <> seller_id
);
CREATE POLICY "Reviewers update own reviews" ON public.reviews FOR UPDATE USING (auth.uid() = reviewer_id);
CREATE POLICY "Reviewers delete own reviews" ON public.reviews FOR DELETE USING (auth.uid() = reviewer_id);
CREATE INDEX idx_reviews_service ON public.reviews(service_id);
CREATE INDEX idx_reviews_seller ON public.reviews(seller_id);

-- =========================
-- JOB REQUESTS (reverse auction)
-- =========================
CREATE TABLE public.job_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  worker_type TEXT NOT NULL CHECK (worker_type IN ('skilled','unskilled')),
  budget NUMERIC(10,2) NOT NULL CHECK (budget >= 0),
  city TEXT,
  location TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','awarded','closed','cancelled')),
  awarded_bid_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.job_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Job requests viewable by all authenticated" ON public.job_requests FOR SELECT TO authenticated USING (true);
CREATE POLICY "Buyers create own job requests" ON public.job_requests FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Buyers update own job requests" ON public.job_requests FOR UPDATE USING (auth.uid() = buyer_id);
CREATE POLICY "Buyers delete own job requests" ON public.job_requests FOR DELETE USING (auth.uid() = buyer_id);
CREATE INDEX idx_jobs_category ON public.job_requests(category);
CREATE INDEX idx_jobs_status ON public.job_requests(status);
CREATE INDEX idx_jobs_buyer ON public.job_requests(buyer_id);

CREATE TRIGGER trg_jobs_updated BEFORE UPDATE ON public.job_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================
-- BIDS
-- =========================
CREATE TABLE public.bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_request_id UUID NOT NULL REFERENCES public.job_requests(id) ON DELETE CASCADE,
  bidder_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL CHECK (amount >= 0),
  message TEXT CHECK (message IS NULL OR char_length(message) <= 1000),
  delivery_days INT CHECK (delivery_days IS NULL OR (delivery_days BETWEEN 1 AND 365)),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected','withdrawn')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (job_request_id, bidder_id)
);
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;

-- Bids visible to: bidder themselves, or owner of the job request
CREATE POLICY "Bids visible to bidder or job owner" ON public.bids FOR SELECT USING (
  auth.uid() = bidder_id OR EXISTS (
    SELECT 1 FROM public.job_requests j WHERE j.id = job_request_id AND j.buyer_id = auth.uid()
  )
);
CREATE POLICY "Sellers create own bids" ON public.bids FOR INSERT WITH CHECK (
  auth.uid() = bidder_id AND EXISTS (
    SELECT 1 FROM public.job_requests j WHERE j.id = job_request_id AND j.status = 'open' AND j.buyer_id <> auth.uid()
  )
);
CREATE POLICY "Sellers update own bids" ON public.bids FOR UPDATE USING (auth.uid() = bidder_id);
CREATE POLICY "Sellers delete own bids" ON public.bids FOR DELETE USING (auth.uid() = bidder_id);

CREATE INDEX idx_bids_job ON public.bids(job_request_id);
CREATE INDEX idx_bids_bidder ON public.bids(bidder_id);

CREATE TRIGGER trg_bids_updated BEFORE UPDATE ON public.bids
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================
-- NOTIFICATIONS
-- =========================
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own notifications" ON public.notifications FOR DELETE USING (auth.uid() = user_id);
-- INSERT happens via SECURITY DEFINER trigger; no client INSERT policy needed.

CREATE INDEX idx_notifications_user_unread ON public.notifications(user_id, is_read, created_at DESC);

-- Trigger: notify all sellers in matching category when a job request is created
CREATE OR REPLACE FUNCTION public.notify_sellers_on_job_request()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, body, link)
  SELECT DISTINCT s.seller_id,
         'new_job_request',
         'New job in ' || NEW.category,
         NEW.title || ' — Budget $' || NEW.budget::text,
         '/jobs/' || NEW.id::text
  FROM public.services s
  WHERE s.category = NEW.category
    AND s.is_active = true
    AND s.seller_id <> NEW.buyer_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_job_request_created
AFTER INSERT ON public.job_requests
FOR EACH ROW EXECUTE FUNCTION public.notify_sellers_on_job_request();

-- Trigger: notify bidder when their bid is accepted
CREATE OR REPLACE FUNCTION public.notify_bidder_on_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status <> OLD.status AND NEW.status IN ('accepted','rejected') THEN
    INSERT INTO public.notifications (user_id, type, title, body, link)
    VALUES (
      NEW.bidder_id,
      'bid_' || NEW.status,
      CASE WHEN NEW.status = 'accepted' THEN 'Your bid was accepted!' ELSE 'Your bid was not chosen' END,
      'Job: ' || (SELECT title FROM public.job_requests WHERE id = NEW.job_request_id),
      '/jobs/' || NEW.job_request_id::text
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_bid_status_change
AFTER UPDATE ON public.bids
FOR EACH ROW EXECUTE FUNCTION public.notify_bidder_on_status_change();

-- Trigger: notify buyer when a new bid is placed on their job
CREATE OR REPLACE FUNCTION public.notify_buyer_on_new_bid()
RETURNS TRIGGER AS $$
DECLARE
  v_buyer UUID;
  v_title TEXT;
BEGIN
  SELECT buyer_id, title INTO v_buyer, v_title FROM public.job_requests WHERE id = NEW.job_request_id;
  IF v_buyer IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title, body, link)
    VALUES (v_buyer, 'new_bid', 'New bid on "' || v_title || '"', 'Amount: $' || NEW.amount::text, '/jobs/' || NEW.job_request_id::text);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_new_bid
AFTER INSERT ON public.bids
FOR EACH ROW EXECUTE FUNCTION public.notify_buyer_on_new_bid();

-- =========================
-- PAYMENTS
-- =========================
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  payee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  job_request_id UUID REFERENCES public.job_requests(id) ON DELETE SET NULL,
  bid_id UUID REFERENCES public.bids(id) ON DELETE SET NULL,
  amount NUMERIC(10,2) NOT NULL CHECK (amount >= 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  method TEXT NOT NULL DEFAULT 'ecocash',
  phone TEXT,
  provider_reference TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','succeeded','failed','cancelled','refunded')),
  raw_response JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants view payments" ON public.payments FOR SELECT USING (
  auth.uid() = payer_id OR auth.uid() = payee_id
);
-- INSERT/UPDATE happens server-side from edge function (service role bypasses RLS).

CREATE INDEX idx_payments_payer ON public.payments(payer_id);
CREATE INDEX idx_payments_payee ON public.payments(payee_id);

CREATE TRIGGER trg_payments_updated BEFORE UPDATE ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
