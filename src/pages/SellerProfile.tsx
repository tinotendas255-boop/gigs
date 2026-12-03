import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ServiceCard, ServiceCardData } from "@/components/ServiceCard";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { SkillLevelBadge, SkillProgressCard } from "@/components/SkillLevelBadge";
import { supabase } from "@/integrations/supabase/client";
import { useEcosystem } from "@/lib/ecosystemStore";
import {
  MapPin,
  MessageCircle,
  Star,
  Briefcase,
  Calendar,
  CheckCircle2,
  Award,
  Trophy,
  Flame,
} from "lucide-react";
import { waLink } from "@/lib/whatsapp";
import { getCandidateAvatar, getServicePhoto } from "@/lib/realPhotos";

const SellerProfile = () => {
  const { id } = useParams();
  const { state } = useEcosystem();
  const [profile, setProfile] = useState<{
    full_name: string;
    bio: string | null;
    location: string | null;
    phone: string | null;
    worker_type: string | null;
    avatar_url?: string | null;
    created_at?: string;
    headline?: string;
  } | null>(null);
  const [services, setServices] = useState<ServiceCardData[]>([]);
  const [stats, setStats] = useState<{ avg: number; count: number; jobs: number } | null>(null);
  const [loading, setLoading] = useState(true);

  const localCandidate =
    id === state.myPassport.id
      ? state.myPassport
      : state.candidates.find((c) => c.id === id);

  useEffect(() => {
    if (!id) return;
    if (localCandidate) {
      const avatarUrl = localCandidate.avatarUrl || getCandidateAvatar(localCandidate.id);
      setProfile({
        full_name: localCandidate.fullName,
        bio: localCandidate.bio,
        location: `${localCandidate.city}, ${localCandidate.country}`,
        phone: localCandidate.phone,
        worker_type: "skilled",
        avatar_url: avatarUrl,
        headline: localCandidate.headline,
      });
      const matchingServices = state.marketplaceServices
        .filter((s) => s.seller_id === localCandidate.id)
        .map((s) => ({
          id: s.id,
          title: s.title,
          price: s.price,
          category: s.category,
          worker_type: s.worker_type,
          location: s.location,
          image_url: s.image_url,
          profiles: { full_name: localCandidate.fullName, avatar_url: avatarUrl },
        }));
      setServices(matchingServices);
      setStats({
        avg: localCandidate.rating,
        count: localCandidate.reviewCount,
        jobs: localCandidate.completedJobs,
      });
      setLoading(false);
      return;
    }

    (async () => {
      const { data: p } = await supabase.from("profiles").select("*").eq("user_id", id).maybeSingle();
      setProfile(p);
      const { data: s } = await supabase
        .from("services")
        .select("id,title,price,category,worker_type,location,image_url")
        .eq("seller_id", id)
        .eq("is_active", true);
      setServices(
        (s ?? []).map((x) => ({
          ...x,
          profiles: p ? { full_name: p.full_name, avatar_url: p.avatar_url } : null,
        })) as ServiceCardData[]
      );
      const { data: revs } = await supabase.from("reviews").select("rating").eq("seller_id", id);
      const arr = revs ?? [];
      const avg = arr.length ? arr.reduce((a, r) => a + r.rating, 0) / arr.length : 0;
      const { count: jobsCount } = await supabase
        .from("bids")
        .select("id", { count: "exact", head: true })
        .eq("bidder_id", id)
        .eq("status", "accepted");
      setStats({ avg, count: arr.length, jobs: jobsCount ?? 0 });
      setLoading(false);
    })();
  }, [id, localCandidate, state.marketplaceServices]);

  if (loading) return <Layout><div className="container py-16"><Card className="h-64 animate-pulse" /></div></Layout>;
  if (!profile) return <Layout><div className="container py-16 text-center">Profile not found.</div></Layout>;

  const passport = localCandidate ?? state.myPassport;
  const memberSince = profile.created_at
    ? new Date(profile.created_at).toLocaleDateString(undefined, { year: "numeric", month: "short" })
    : null;
  const wa = waLink(profile.phone, `Hi ${profile.full_name}, I viewed your Digital Skills Passport on Gigs.`);

  return (
    <Layout>
      <section className="bg-gradient-hero text-navy-foreground">
        <div className="container py-8 md:py-12">
          <div className="flex flex-col items-start gap-5 md:flex-row md:items-center">
            <Avatar className="h-20 w-20 border-4 border-primary/40 shadow-glow md:h-28 md:w-28">
              <AvatarImage
                src={profile.avatar_url ?? localCandidate?.avatarUrl ?? getCandidateAvatar(id)}
                alt={profile.full_name}
                className="object-cover object-top"
              />
              <AvatarFallback className="bg-gradient-mint text-3xl text-navy">
                {profile.full_name?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold md:text-4xl">{profile.full_name}</h1>
                <CheckCircle2 className="h-5 w-5 text-primary" aria-label="Verified" />
                <SkillLevelBadge level={passport.overallLevel} showFull />
              </div>
              <p className="mt-1 text-sm font-medium text-primary-glow">
                {profile.headline ?? passport.headline}
              </p>
              {profile.bio && (
                <p className="mt-1 max-w-2xl text-sm text-navy-foreground/80 md:text-base">
                  {profile.bio}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-navy-foreground/80">
                {stats && stats.count > 0 && (
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-primary text-primary" /> {stats.avg.toFixed(1)}{" "}
                    <span className="text-navy-foreground/60">({stats.count})</span>
                  </span>
                )}
                {stats && stats.jobs > 0 && (
                  <span className="flex items-center gap-1">
                    <Briefcase className="h-4 w-4" /> {stats.jobs} completed jobs
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Trophy className="h-4 w-4 text-primary" /> {passport.xp} XP
                </span>
                <span className="flex items-center gap-1">
                  <Flame className="h-4 w-4 text-amber-400" /> {passport.streakDays}d streak
                </span>
                {memberSince && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" /> Joined {memberSince}
                  </span>
                )}
                {profile.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" /> {profile.location}
                  </span>
                )}
              </div>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" /> Contact on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Digital Skills Passport Details */}
      <section className="container py-8 space-y-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-display text-xl font-bold text-navy">
              Verified Skills & Levels (1–6)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {passport.skills.map((sk) => (
                <SkillProgressCard key={sk.skillName} skill={sk} />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <Card className="p-5">
              <h3 className="font-display text-lg font-semibold text-navy flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-400" /> Certificates ({passport.certificatesCount})
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                {passport.certificates.length ? (
                  passport.certificates.map((c) => (
                    <li key={c} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span>{c}</span>
                    </li>
                  ))
                ) : (
                  <li>No certificates earned yet</li>
                )}
              </ul>
            </Card>

            <Card className="p-5">
              <h3 className="font-display text-lg font-semibold text-navy">Achievements & Badges</h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {passport.badges.map((b) => (
                  <Badge key={b} className="bg-primary/15 text-primary border border-primary/30">
                    {b}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Work Experience */}
        {passport.workExperience.length > 0 && (
          <div>
            <h2 className="mb-3 font-display text-xl font-bold text-navy">Work Experience</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {passport.workExperience.map((w) => (
                <Card key={w.id} className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-navy">{w.role}</h3>
                    <Badge variant="outline" className="text-[11px]">{w.period}</Badge>
                  </div>
                  <p className="text-xs font-medium text-primary">{w.company}</p>
                  <p className="mt-1.5 text-sm text-muted-foreground">{w.description}</p>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Services */}
        <div>
          <h2 className="mb-4 font-display text-xl font-bold text-navy md:text-2xl">
            Services ({services.length})
          </h2>
          {services.length === 0 ? (
            <Card className="border-dashed bg-muted/30 p-10 text-center text-muted-foreground">
              No active services yet.
            </Card>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {services.map((s) => (
                <ServiceCard key={s.id} s={s} />
              ))}
            </div>
          )}
        </div>

        {passport.portfolioHighlights.length > 0 && (
          <div>
            <h2 className="mb-4 font-display text-xl font-bold text-navy">
              Portfolio Projects ({passport.portfolioCount})
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {passport.portfolioHighlights.map((p) => (
                <Card key={p.title} className="overflow-hidden">
                  <div className="h-36 w-full overflow-hidden bg-muted">
                    <img
                      src={getServicePhoto(p.category, p.imageUrl)}
                      alt={p.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <Badge variant="secondary" className="text-[10px]">{p.category}</Badge>
                    <h3 className="mt-2 font-display font-semibold text-navy">{p.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </section>

      {id && !localCandidate && <PortfolioGallery userId={id} />}
    </Layout>
  );
};

export default SellerProfile;
