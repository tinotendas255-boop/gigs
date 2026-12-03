-- AGENCIES
CREATE TABLE public.agencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  logo_url TEXT,
  city TEXT,
  website TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.agencies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Agencies viewable by everyone" ON public.agencies FOR SELECT USING (true);
CREATE POLICY "Owners create agencies" ON public.agencies FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners update agencies" ON public.agencies FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners delete agencies" ON public.agencies FOR DELETE USING (auth.uid() = owner_id);
CREATE TRIGGER trg_agencies_updated BEFORE UPDATE ON public.agencies
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- AGENCY MEMBERS
CREATE TABLE public.agency_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES public.agencies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(agency_id, user_id)
);
ALTER TABLE public.agency_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members viewable by everyone" ON public.agency_members FOR SELECT USING (true);
CREATE POLICY "Owner manages members" ON public.agency_members FOR ALL
  USING (EXISTS (SELECT 1 FROM public.agencies a WHERE a.id = agency_id AND a.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.agencies a WHERE a.id = agency_id AND a.owner_id = auth.uid()));

-- SERVICES.agency_id (optional)
ALTER TABLE public.services ADD COLUMN agency_id UUID REFERENCES public.agencies(id) ON DELETE SET NULL;

-- NOTIFY SELLER ON NEW CONVERSATION
CREATE OR REPLACE FUNCTION public.notify_seller_on_contact()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_buyer_name TEXT;
  v_service_title TEXT;
BEGIN
  SELECT full_name INTO v_buyer_name FROM public.profiles WHERE user_id = NEW.buyer_id;
  IF NEW.service_id IS NOT NULL THEN
    SELECT title INTO v_service_title FROM public.services WHERE id = NEW.service_id;
  END IF;
  INSERT INTO public.notifications (user_id, type, title, body, link)
  VALUES (
    NEW.seller_id,
    'new_message',
    COALESCE(v_buyer_name, 'A buyer') || ' wants to chat',
    COALESCE('About: ' || v_service_title, 'New conversation started'),
    '/messages/' || NEW.id::text
  );
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_notify_seller_on_contact
AFTER INSERT ON public.conversations
FOR EACH ROW EXECUTE FUNCTION public.notify_seller_on_contact();

-- Wire up existing notification triggers (in case missing)
DROP TRIGGER IF EXISTS trg_notify_sellers_on_job_request ON public.job_requests;
CREATE TRIGGER trg_notify_sellers_on_job_request
AFTER INSERT ON public.job_requests
FOR EACH ROW EXECUTE FUNCTION public.notify_sellers_on_job_request();

DROP TRIGGER IF EXISTS trg_notify_buyer_on_new_bid ON public.bids;
CREATE TRIGGER trg_notify_buyer_on_new_bid
AFTER INSERT ON public.bids
FOR EACH ROW EXECUTE FUNCTION public.notify_buyer_on_new_bid();

DROP TRIGGER IF EXISTS trg_notify_bidder_on_status_change ON public.bids;
CREATE TRIGGER trg_notify_bidder_on_status_change
AFTER UPDATE ON public.bids
FOR EACH ROW EXECUTE FUNCTION public.notify_bidder_on_status_change();