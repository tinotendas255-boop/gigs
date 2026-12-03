import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useEcosystem } from "@/lib/ecosystemStore";
import { type SkillLevelNumber } from "@/lib/ecosystem";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import { toast } from "sonner";
import { getCategory } from "@/lib/categories";
import {
  MapPin,
  MessageCircle,
  ArrowLeft,
  CheckCircle2,
  Smartphone,
  Share2,
  Clock,
  Star,
} from "lucide-react";
import { waLink } from "@/lib/whatsapp";
import { Reviews } from "@/components/Reviews";
import { EcoCashDialog } from "@/components/EcoCashDialog";
import { ShareServiceDialog } from "@/components/ShareServiceDialog";
import { getCandidateAvatar, getServicePhoto } from "@/lib/realPhotos";

const ServiceDetail = () => {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const { state } = useEcosystem();
  const [service, setService] = useState<{
    id: string;
    title: string;
    description: string;
    price: number;
    priceLabel?: string;
    deliveryDays?: number;
    category: string;
    worker_type: string;
    location: string | null;
    image_url: string | null;
    seller_id: string;
    isLocal?: boolean;
  } | null>(null);
  const [seller, setSeller] = useState<{
    user_id: string;
    full_name: string;
    location: string | null;
    bio: string | null;
    phone: string | null;
    avatar_url?: string | null;
    overallLevel?: SkillLevelNumber;
    rating?: number;
    completedJobs?: number;
    portfolioHighlights?: Array<{
      title: string;
      category: string;
      description: string;
      imageUrl?: string;
    }>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [contacting, setContacting] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const localMatch = state.marketplaceServices.find((m) => m.id === id);
      if (localMatch) {
        const cand =
          localMatch.seller_id === state.myPassport.id
            ? state.myPassport
            : state.candidates.find((c) => c.id === localMatch.seller_id);
        setService({
          ...localMatch,
          isLocal: true,
        });
        if (cand) {
          setSeller({
            user_id: cand.id,
            full_name: cand.fullName,
            location: cand.city,
            bio: cand.bio,
            phone: cand.phone,
            avatar_url: cand.avatarUrl || getCandidateAvatar(cand.id),
            overallLevel: cand.overallLevel,
            rating: cand.rating,
            completedJobs: cand.completedJobs,
            portfolioHighlights: cand.portfolioHighlights,
          });
        }
        setLoading(false);
        return;
      }

      const { data: s } = await supabase.from("services").select("*").eq("id", id).maybeSingle();
      setService(s);
      if (s) {
        const { data: p } = await supabase.from("profiles").select("*").eq("user_id", s.seller_id).maybeSingle();
        setSeller(p);
      }
      setLoading(false);
    })();
  }, [id, state.marketplaceServices, state.candidates, state.myPassport]);

  const contact = async () => {
    if (service?.isLocal) {
      toast.info("Direct messaging opens with WhatsApp or in-app chat once signed in.");
      return;
    }
    if (!user) {
      nav("/auth?mode=signup");
      return;
    }
    if (user.id === service.seller_id) {
      toast.info("That's your own service!");
      return;
    }
    setContacting(true);
    const { data: existing } = await supabase
      .from("conversations")
      .select("id")
      .eq("service_id", service.id)
      .eq("buyer_id", user.id)
      .eq("seller_id", service.seller_id)
      .maybeSingle();
    let convId = existing?.id;
    if (!convId) {
      const { data, error } = await supabase
        .from("conversations")
        .insert({ service_id: service.id, buyer_id: user.id, seller_id: service.seller_id })
        .select("id")
        .single();
      if (error) {
        toast.error(error.message);
        setContacting(false);
        return;
      }
      convId = data.id;
    }
    nav(`/messages/${convId}`);
  };

  if (loading) return <Layout><div className="container py-16"><Card className="h-96 animate-pulse" /></div></Layout>;
  if (!service) return <Layout><div className="container py-16 text-center">Service not found.</div></Layout>;

  const cat = getCategory(service.category);

  return (
    <Layout>
      <div className="container py-8">
        <Button variant="ghost" size="sm" onClick={() => nav(-1)} className="mb-4">
          <ArrowLeft className="mr-1 h-4 w-4" /> Back
        </Button>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{cat?.name ?? service.category}</Badge>
              <Badge className="bg-primary text-navy">
                {service.worker_type === "skilled" ? "Skilled" : "Hands-on"}
              </Badge>
              {seller?.overallLevel && <SkillLevelBadge level={seller.overallLevel} showFull />}
            </div>
            <h1 className="font-display text-3xl font-bold text-navy md:text-4xl">{service.title}</h1>
            <div className="mt-6 aspect-[16/10] overflow-hidden rounded-2xl bg-gradient-hero shadow-card">
              <img
                src={getServicePhoto(service.category, service.image_url)}
                alt={service.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <Card className="mt-6 p-6">
              <h2 className="font-display text-xl font-semibold text-navy">About this service</h2>
              <p className="mt-3 whitespace-pre-wrap text-foreground/80">{service.description}</p>
            </Card>
            {seller?.portfolioHighlights && seller.portfolioHighlights.length > 0 && (
              <Card className="mt-6 p-6">
                <h2 className="font-display text-xl font-semibold text-navy">Provider Portfolio Samples</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {seller.portfolioHighlights.map((p) => (
                    <div key={p.title} className="overflow-hidden rounded-lg border border-border/60">
                      <div className="h-32 w-full overflow-hidden bg-muted">
                        <img
                          src={p.imageUrl || getServicePhoto(p.category)}
                          alt={p.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-3">
                        <p className="font-semibold text-sm text-navy">{p.title}</p>
                        <p className="text-xs text-primary">{p.category}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
            {!service.isLocal && <Reviews serviceId={service.id} sellerId={service.seller_id} />}
          </div>

          <div className="space-y-4">
            <Card className="p-6 shadow-card">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {service.priceLabel ? "Pricing" : "Starting at"}
              </p>
              <p className="mt-1 font-display text-4xl font-bold text-forest">
                {service.priceLabel ? service.priceLabel : `$${Number(service.price).toFixed(2)}`}
              </p>
              <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {service.location && (
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" /> {service.location}
                  </p>
                )}
                {service.deliveryDays && (
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" /> Delivery in {service.deliveryDays} day{service.deliveryDays === 1 ? "" : "s"}
                  </p>
                )}
                {seller?.rating && (
                  <p className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-primary text-primary" /> {seller.rating.toFixed(1)}/5 ({seller.completedJobs} completed jobs)
                  </p>
                )}
              </div>

              <Button onClick={contact} disabled={contacting} className="mt-5 w-full bg-gradient-mint text-navy">
                <MessageCircle className="mr-2 h-4 w-4" /> Book / Contact Provider
              </Button>
              <Button
                onClick={() => setPayOpen(true)}
                variant="outline"
                className="mt-2 w-full"
              >
                <Smartphone className="mr-2 h-4 w-4" /> Pay with EcoCash
              </Button>
              <Button onClick={() => setShareOpen(true)} variant="outline" className="mt-2 w-full">
                <Share2 className="mr-2 h-4 w-4" /> Share this listing
              </Button>
              {(() => {
                const link = waLink(
                  seller?.phone,
                  `Hi ${seller?.full_name ?? ""}, I'm interested in your "${service.title}" service on Gigs.`
                );
                return link ? (
                  <a
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-md border border-[#25D366] bg-[#25D366] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
                  >
                    <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                  </a>
                ) : null;
              })()}
              <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> Verified Skills Passport</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> EcoCash Payment Ready</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> Local Zimbabwean talent</li>
              </ul>
            </Card>

            {seller && (
              <Card className="p-6">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  About the provider
                </p>
                <Link to={`/seller/${seller.user_id}`} className="mt-3 flex items-center gap-3 group">
                  <Avatar className="h-12 w-12 border-2 border-primary/30">
                    <AvatarImage src={seller.avatar_url ?? undefined} />
                    <AvatarFallback className="bg-gradient-mint text-navy">
                      {seller.full_name?.[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-display font-semibold text-navy group-hover:text-forest">
                      {seller.full_name}
                    </p>
                    {seller.location && <p className="text-xs text-muted-foreground">{seller.location}</p>}
                  </div>
                </Link>
                {seller.bio && <p className="mt-3 line-clamp-3 text-sm text-foreground/70">{seller.bio}</p>}
                <Button asChild variant="outline" className="mt-4 w-full">
                  <Link to={`/seller/${seller.user_id}`}>View Digital Skills Passport</Link>
                </Button>
              </Card>
            )}
          </div>
        </div>
        <EcoCashDialog
          open={payOpen}
          onOpenChange={setPayOpen}
          amount={Math.max(5, Number(service.price) || 25)}
          payeeId={service.seller_id}
          serviceId={service.isLocal ? undefined : service.id}
          purpose={service.title}
          counterpartyName={seller?.full_name ?? "Service Provider"}
          txType="service_payment"
        />
        <ShareServiceDialog
          open={shareOpen}
          onOpenChange={setShareOpen}
          service={service}
          sellerName={seller?.full_name}
          sellerAvatarUrl={seller?.avatar_url}
          isOwner={service?.seller_id === user?.id}
        />
      </div>
    </Layout>
  );
};

export default ServiceDetail;
