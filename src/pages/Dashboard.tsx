import { useEffect, useState, useRef, FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useEcosystem } from "@/lib/ecosystemStore";
import { COURSES } from "@/lib/coursesData";
import { SkillLevelBadge, SkillProgressCard } from "@/components/SkillLevelBadge";
import { toast } from "sonner";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { ZIM_CITIES } from "@/lib/cities";
import {
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Upload,
  Loader2,
  Briefcase,
  Eye,
  Star,
  MessageSquare,
  Building2,
  Share2,
  Award,
  Flame,
  Trophy,
  GraduationCap,
  Wallet,
} from "lucide-react";
import { z } from "zod";
import { AvatarUpload } from "@/components/AvatarUpload";
import { PortfolioManager } from "@/components/PortfolioManager";
import { ReferralCard } from "@/components/ReferralCard";
import { AgencyManager } from "@/components/AgencyManager";
import { ShareServiceDialog } from "@/components/ShareServiceDialog";
import { AVATAR_PHOTOS, getCoursePhoto, getServicePhoto } from "@/lib/realPhotos";

const serviceSchema = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(20).max(2000),
  price: z.number().min(0).max(1000000),
  category: z.string().min(1),
});

const isSupabaseConfigured = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const { state, wallet, actions } = useEcosystem();
  const nav = useNavigate();
  const [profile, setProfile] = useState<{
    full_name: string;
    bio: string | null;
    city: string | null;
    location: string | null;
    phone: string | null;
    avatar_url: string | null;
  } | null>(null);
  const [dbServices, setDbServices] = useState<
    Array<{
      id: string;
      title: string;
      description: string;
      price: number;
      category: string;
      worker_type: string;
      city: string | null;
      location: string | null;
      image_url: string | null;
      seller_id: string;
    }>
  >([]);
  const [stats, setStats] = useState({ services: 0, reviews: 0, avg: 0, unread: 0 });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<{
    id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    city: string | null;
    location: string | null;
    image_url: string | null;
  } | null>(null);
  const [sharing, setSharing] = useState<{
    id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    city?: string | null;
    location: string | null;
    image_url: string | null;
  } | null>(null);
  const [serviceImage, setServiceImage] = useState<string>("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const imgRef = useRef<HTMLInputElement>(null);

  // Experience & Local portfolio form
  const [expRole, setExpRole] = useState("");
  const [expCompany, setExpCompany] = useState("");
  const [expPeriod, setExpPeriod] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [localPortTitle, setLocalPortTitle] = useState("");
  const [localPortCat, setLocalPortCat] = useState("Graphic Design");
  const [localPortDesc, setLocalPortDesc] = useState("");

  useEffect(() => {
    if (isSupabaseConfigured && !authLoading && !user) nav("/auth");
  }, [user, authLoading, nav]);

  const load = async () => {
    if (!user) return;
    const { data: p } = await supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle();
    setProfile(p);
    if (p) {
      actions.syncAuthUser(p.full_name, p.city, p.bio, p.phone);
    }
    const { data: s } = await supabase
      .from("services")
      .select("*")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false });
    setDbServices(s ?? []);
    const { data: revs } = await supabase.from("reviews").select("rating").eq("seller_id", user.id);
    const arr = revs ?? [];
    const avg = arr.length ? arr.reduce((a, r) => a + r.rating, 0) / arr.length : 0;
    const { count: unread } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
    setStats({ services: (s ?? []).length, reviews: arr.length, avg, unread: unread ?? 0 });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const services =
    user && dbServices.length > 0
      ? dbServices
      : state.marketplaceServices.filter((s) => s.seller_id === state.myPassport.id);

  const saveProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const updates = {
      full_name: String(fd.get("full_name") ?? ""),
      bio: String(fd.get("bio") ?? ""),
      city: String(fd.get("city") ?? "") || null,
      location: String(fd.get("location") ?? "") || null,
      phone: String(fd.get("phone") ?? ""),
      avatar_url: String(fd.get("avatar_url") ?? "") || null,
    };
    actions.updatePassport({
      fullName: updates.full_name,
      headline: String(fd.get("headline") ?? state.myPassport.headline),
      bio: updates.bio,
      city: updates.city || state.myPassport.city,
      phone: updates.phone,
      expectedRateUsd: Number(fd.get("expectedRateUsd") ?? state.myPassport.expectedRateUsd),
      availability: String(fd.get("availability") ?? state.myPassport.availability) as
        | "Immediate"
        | "Part-time"
        | "Weekends"
        | "2 Weeks Notice",
    });

    if (user && isSupabaseConfigured) {
      const { error } = await supabase.from("profiles").update(updates).eq("user_id", user.id);
      if (error) return toast.error(error.message);
      load();
    }
    toast.success("Skills Passport & profile saved!");
  };

  const saveService = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      title: String(fd.get("title") ?? ""),
      description: String(fd.get("description") ?? ""),
      price: Number(fd.get("price") ?? 0),
      category: String(fd.get("category") ?? ""),
      image_url: serviceImage || null,
      location: String(fd.get("location") ?? "") || null,
      city: String(fd.get("city") ?? "") || null,
    };
    const parsed = serviceSchema.safeParse(data);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0].message);
      return;
    }
    const cat = getCategory(data.category);
    if (!cat) {
      toast.error("Pick a category");
      return;
    }

    if (user && isSupabaseConfigured) {
      if (!data.image_url) {
        toast.error("Upload a real photo of your work");
        return;
      }
      const payload = { ...data, worker_type: cat.workerType, seller_id: user.id };
      if (editing) {
        const { error } = await supabase.from("services").update(payload).eq("id", editing.id);
        if (error) return toast.error(error.message);
        toast.success("Service updated");
      } else {
        const { error } = await supabase.from("services").insert(payload);
        if (error) return toast.error(error.message);
        toast.success("Service listed!");
      }
      setOpen(false);
      setEditing(null);
      setServiceImage("");
      load();
      return;
    }

    actions.addServiceListing({
      title: data.title,
      description: data.description,
      price: data.price,
      category: data.category,
      worker_type: cat.workerType,
      city: data.city || state.myPassport.city,
      location: data.location || state.myPassport.city,
      deliveryDays: 3,
      seller_id: state.myPassport.id,
      sellerName: state.myPassport.fullName,
      sellerLevel: state.myPassport.overallLevel,
      rating: state.myPassport.rating,
      reviewsCount: state.myPassport.reviewCount,
      image_url: data.image_url,
    });
    toast.success("Service listed on the marketplace!");
    setOpen(false);
    setEditing(null);
    setServiceImage("");
  };

  const onServiceImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5MB");
    if (!file.type.startsWith("image/")) return toast.error("Pick an image file");
    if (!user || !isSupabaseConfigured) {
      const reader = new FileReader();
      reader.onload = () => setServiceImage(String(reader.result || ""));
      reader.readAsDataURL(file);
      return;
    }
    setUploadingImg(true);
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${user.id}/services/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("portfolio").upload(path, file);
    if (error) {
      setUploadingImg(false);
      return toast.error(error.message);
    }
    const {
      data: { publicUrl },
    } = supabase.storage.from("portfolio").getPublicUrl(path);
    setServiceImage(publicUrl);
    setUploadingImg(false);
  };

  const removeService = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted");
      load();
    }
  };

  if (isSupabaseConfigured && (authLoading || !user)) {
    return <Layout><div className="container py-16">Loading...</div></Layout>;
  }

  const displayName = profile?.full_name ?? state.myPassport.fullName;
  const passportLink = user ? `/seller/${user.id}` : `/seller/${state.myPassport.id}`;
  const enrolledCourses = Object.values(state.enrollments);

  return (
    <Layout>
      <div className="container py-6 md:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <Avatar className="h-14 w-14 shrink-0 border-2 border-primary/30">
              <AvatarImage
                src={profile?.avatar_url ?? state.myPassport.avatarUrl ?? AVATAR_PHOTOS.nyasha}
                alt={displayName}
                className="object-cover object-top"
              />
              <AvatarFallback className="bg-gradient-mint font-bold text-navy">
                {displayName.slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  Skill Seeker & Freelancer Workspace
                </p>
                <SkillLevelBadge level={state.myPassport.overallLevel} showFull />
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold text-navy md:text-3xl">
                {displayName}
              </h1>
              <p className="text-sm text-muted-foreground">{state.myPassport.headline}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/employer">
                <Building2 className="mr-1.5 h-4 w-4" /> Switch to Employer Hub
              </Link>
            </Button>
            {user && (
              <Button asChild variant="outline" size="sm">
                <Link to="/messages"><MessageSquare className="mr-1 h-4 w-4" /> Inbox</Link>
              </Button>
            )}
            <Button asChild size="sm" className="bg-gradient-mint text-navy">
              <Link to={passportLink}><Eye className="mr-1 h-4 w-4" /> Public Skills Passport</Link>
            </Button>
          </div>
        </div>

        {/* Stat strip */}
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            { label: "Overall Level", value: `L${state.myPassport.overallLevel}/6`, icon: Award },
            { label: "XP & Streak", value: `${state.myPassport.xp} · ${state.myPassport.streakDays}d`, icon: Flame },
            { label: "Certificates", value: state.certificates.length, icon: Trophy },
            { label: "Wallet Balance", value: `$${wallet.availableBalance.toFixed(0)}`, icon: Wallet },
            {
              label: "Avg Rating",
              value: stats.avg ? stats.avg.toFixed(1) : state.myPassport.rating.toFixed(1),
              icon: Star,
            },
          ].map((s) => (
            <Card key={s.label} className="flex items-center gap-3 p-3 md:p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{s.label}</p>
                <p className="font-display text-lg font-bold text-navy">{s.value}</p>
              </div>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="passport">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1.5 p-1.5 sm:w-auto">
            <TabsTrigger value="passport">Skills Passport</TabsTrigger>
            <TabsTrigger value="learning">My Learning ({enrolledCourses.length})</TabsTrigger>
            <TabsTrigger value="services">My Services ({services.length})</TabsTrigger>
            <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
            <TabsTrigger value="profile">Profile & Experience</TabsTrigger>
            <TabsTrigger value="wallet">EcoCash Wallet</TabsTrigger>
            {user && <TabsTrigger value="agency"><Building2 className="mr-1 h-3.5 w-3.5" />Agency</TabsTrigger>}
            {user && <TabsTrigger value="referrals">Referrals</TabsTrigger>}
          </TabsList>

          {/* SKILLS PASSPORT */}
          <TabsContent value="passport" className="mt-6 space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-navy">
                    Individual Skill Levels (Competence-Verified)
                  </h2>
                  <Button asChild size="sm" variant="outline">
                    <Link to="/learn">Level Up in Learn & Earn</Link>
                  </Button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {state.myPassport.skills.map((sk) => (
                    <SkillProgressCard key={sk.skillName} skill={sk} />
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <Card className="p-5">
                  <h3 className="font-display text-lg font-semibold text-navy">
                    Verified Certificates ({state.certificates.length})
                  </h3>
                  {state.certificates.length === 0 ? (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Complete a course assessment (&gt;=70%) and ECO AI practical project to earn your first certificate.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2.5">
                      {state.certificates.map((c) => (
                        <div key={c.id} className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs">
                          <p className="font-semibold text-navy">{c.courseTitle}</p>
                          <p className="text-muted-foreground">
                            Score: {c.score}% · Code: <span className="font-mono">{c.verificationCode}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                <Card className="p-5">
                  <h3 className="font-display text-lg font-semibold text-navy">Achievement Badges</h3>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {state.myPassport.badges.map((b) => (
                      <Badge key={b} className="bg-primary/15 text-primary border border-primary/30">
                        {b}
                      </Badge>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* MY LEARNING */}
          <TabsContent value="learning" className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-navy">Enrolled Courses</h2>
              <Button asChild className="bg-gradient-mint text-navy" size="sm">
                <Link to="/learn"><GraduationCap className="mr-1.5 h-4 w-4" /> Browse All {COURSES.length} Courses</Link>
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {enrolledCourses.map((enr) => {
                const course = COURSES.find((c) => c.slug === enr.courseSlug);
                if (!course) return null;
                const pct = Math.round(
                  ((enr.completedLessonIds.length + (enr.quizPassed ? 1 : 0) + (enr.certificateId ? 1 : 0)) /
                    (course.lessons.length + 2)) *
                    100
                );
                return (
                  <Card key={course.slug} className="overflow-hidden">
                    <div className="h-32 w-full overflow-hidden bg-muted">
                      <img
                        src={getCoursePhoto(course.slug, course.category)}
                        alt={course.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="capitalize">{course.category}</Badge>
                        <span className="text-xs font-semibold text-primary">{pct}%</span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold text-navy">{course.title}</h3>
                      <Progress value={pct} className="mt-3 h-2" />
                      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{enr.completedLessonIds.length}/{course.lessons.length} lessons · Quiz: {enr.quizPassed ? "Passed" : "Pending"}</span>
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/learn/${course.slug}`}>Continue</Link>
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* SERVICES */}
          <TabsContent value="services" className="mt-6">
            <div className="mb-4 flex justify-end">
              <Dialog
                open={open}
                onOpenChange={(o) => {
                  setOpen(o);
                  if (!o) {
                    setEditing(null);
                    setServiceImage("");
                  } else {
                    setServiceImage(editing?.image_url ?? "");
                  }
                }}
              >
                <DialogTrigger asChild>
                  <Button
                    className="bg-gradient-mint text-navy"
                    onClick={() => {
                      setEditing(null);
                      setServiceImage("");
                    }}
                  >
                    <Plus className="mr-1 h-4 w-4" /> List a service
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>{editing ? "Edit service" : "New freelance service"}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={saveService} className="space-y-3">
                    <div><Label>Title</Label><Input name="title" defaultValue={editing?.title} required /></div>
                    <div>
                      <Label>Category</Label>
                      <Select name="category" defaultValue={editing?.category} required>
                        <SelectTrigger><SelectValue placeholder="Pick a category" /></SelectTrigger>
                        <SelectContent>
                          <div className="px-2 py-1 text-xs font-bold uppercase text-muted-foreground">Skilled</div>
                          {CATEGORIES.filter((c) => c.workerType === "skilled").map((c) => (
                            <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
                          ))}
                          <div className="px-2 py-1 text-xs font-bold uppercase text-muted-foreground">Hands-on / Practical</div>
                          {CATEGORIES.filter((c) => c.workerType === "unskilled").map((c) => (
                            <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div><Label>Description</Label><Textarea name="description" rows={4} defaultValue={editing?.description} required /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Price (USD)</Label><Input name="price" type="number" min="0" step="0.01" defaultValue={editing?.price ?? 20} required /></div>
                      <div>
                        <Label>City</Label>
                        <Select name="city" defaultValue={editing?.city ?? "Harare"}>
                          <SelectTrigger><SelectValue placeholder="Pick city" /></SelectTrigger>
                          <SelectContent>
                            {ZIM_CITIES.map((c) => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div><Label>Location detail (optional)</Label><Input name="location" placeholder="Avondale, Harare" defaultValue={editing?.location ?? ""} /></div>
                    <div>
                      <Label>Photo of your work {isSupabaseConfigured ? "*" : "(optional)"}</Label>
                      <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={onServiceImage} />
                      <div className="mt-1 flex items-center gap-3">
                        <Button type="button" variant="outline" size="sm" onClick={() => imgRef.current?.click()} disabled={uploadingImg}>
                          {uploadingImg ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Upload className="mr-1 h-4 w-4" />}
                          {serviceImage ? "Replace photo" : "Upload photo"}
                        </Button>
                        {serviceImage && <img src={serviceImage} alt="preview" className="h-14 w-14 rounded object-cover border" />}
                      </div>
                    </div>
                    <Button type="submit" className="w-full bg-gradient-mint text-navy">
                      {editing ? "Save changes" : "Publish Service"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {services.length === 0 ? (
              <Card className="border-dashed bg-muted/30 p-12 text-center">
                <p className="text-muted-foreground">No services yet. List your first freelance offer!</p>
              </Card>
            ) : (
              <div className="grid gap-3">
                {services.map((s) => {
                  const cat = getCategory(s.category);
                  return (
                    <Card key={s.id} className="flex flex-wrap items-center gap-4 p-4">
                      <img
                        src={getServicePhoto(s.category, s.image_url)}
                        alt={s.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const fallback = getServicePhoto(s.category);
                          if (e.currentTarget.src !== fallback) {
                            e.currentTarget.src = fallback;
                          }
                        }}
                        className="h-16 w-24 shrink-0 rounded-lg border object-cover sm:h-20 sm:w-28"
                      />
                      <div className="flex-1 min-w-[200px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display font-semibold text-navy">{s.title}</h3>
                          <Badge variant="secondary">{cat?.name ?? s.category}</Badge>
                        </div>
                        <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{s.description}</p>
                      </div>
                      <p className="font-display text-lg font-bold text-forest">${Number(s.price).toFixed(0)}</p>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" onClick={() => setSharing(s)} aria-label="Share service">
                          <Share2 className="h-4 w-4" />
                        </Button>
                        <Button asChild size="icon" variant="ghost">
                          <Link to={`/service/${s.id}`}><ExternalLink className="h-4 w-4" /></Link>
                        </Button>
                        {user && (
                          <>
                            <Button size="icon" variant="ghost" onClick={() => { setEditing(s); setOpen(true); }}><Edit className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" onClick={() => removeService(s.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          </>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* PORTFOLIO */}
          <TabsContent value="portfolio" className="mt-6 space-y-6">
            {user && isSupabaseConfigured ? (
              <PortfolioManager userId={user.id} />
            ) : (
              <div className="grid gap-6 lg:grid-cols-3">
                <Card className="p-5 space-y-3 h-fit">
                  <h3 className="font-display font-semibold text-navy">Add Portfolio Project</h3>
                  <Input value={localPortTitle} onChange={(e) => setLocalPortTitle(e.target.value)} placeholder="Project Title" />
                  <Input value={localPortCat} onChange={(e) => setLocalPortCat(e.target.value)} placeholder="Skill Category" />
                  <Textarea rows={3} value={localPortDesc} onChange={(e) => setLocalPortDesc(e.target.value)} placeholder="Results & tools used..." />
                  <Button
                    className="w-full bg-gradient-mint text-navy"
                    onClick={() => {
                      if (!localPortTitle.trim()) return toast.error("Enter a title");
                      actions.addPortfolioWork(localPortTitle.trim(), localPortCat, localPortDesc.trim());
                      setLocalPortTitle("");
                      setLocalPortDesc("");
                      toast.success("Portfolio work added (+40 XP & competence evidence updated)!");
                    }}
                  >
                    Add Project (+40 XP)
                  </Button>
                </Card>

                <div className="lg:col-span-2 grid gap-3 sm:grid-cols-2">
                  {state.myPassport.portfolioHighlights.map((p) => (
                    <Card key={p.title} className="overflow-hidden">
                      <div className="h-32 w-full overflow-hidden bg-muted">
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
                        <h4 className="mt-2 font-display font-semibold text-navy">{p.title}</h4>
                        <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* PROFILE & WORK EXPERIENCE */}
          <TabsContent value="profile" className="mt-6 space-y-6">
            <Card className="p-6">
              {user && isSupabaseConfigured && (
                <div className="mb-6">
                  <Label className="mb-2 block">Profile photo</Label>
                  <AvatarUpload
                    userId={user.id}
                    currentUrl={profile?.avatar_url}
                    fallback={profile?.full_name}
                    onUploaded={async (url) => {
                      await supabase.from("profiles").update({ avatar_url: url }).eq("user_id", user.id);
                      load();
                    }}
                  />
                </div>
              )}
              <form onSubmit={saveProfile} className="grid gap-4 md:grid-cols-2">
                <div><Label>Full name</Label><Input name="full_name" defaultValue={displayName} required /></div>
                <div><Label>Professional Headline</Label><Input name="headline" defaultValue={state.myPassport.headline} /></div>
                <div><Label>Phone (EcoCash / WhatsApp)</Label><Input name="phone" defaultValue={profile?.phone ?? state.myPassport.phone ?? ""} /></div>
                <div>
                  <Label>City</Label>
                  <Select name="city" defaultValue={profile?.city ?? state.myPassport.city}>
                    <SelectTrigger><SelectValue placeholder="Pick city" /></SelectTrigger>
                    <SelectContent>
                      {ZIM_CITIES.map((c) => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Expected Rate (USD)</Label><Input name="expectedRateUsd" type="number" defaultValue={state.myPassport.expectedRateUsd} /></div>
                <div>
                  <Label>Availability</Label>
                  <Select name="availability" defaultValue={state.myPassport.availability}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Immediate">Immediate</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Weekends">Weekends</SelectItem>
                      <SelectItem value="2 Weeks Notice">2 Weeks Notice</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <input type="hidden" name="avatar_url" value={profile?.avatar_url ?? ""} />
                <div className="md:col-span-2"><Label>Biography</Label><Textarea name="bio" rows={3} defaultValue={profile?.bio ?? state.myPassport.bio} /></div>
                <div className="md:col-span-2"><Button type="submit" className="bg-gradient-mint text-navy">Save Skills Passport</Button></div>
              </form>
            </Card>

            <Card className="p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-navy">Work Experience</h3>
              <div className="grid gap-3 md:grid-cols-4">
                <Input value={expRole} onChange={(e) => setExpRole(e.target.value)} placeholder="Role / Title" />
                <Input value={expCompany} onChange={(e) => setExpCompany(e.target.value)} placeholder="Company / Client" />
                <Input value={expPeriod} onChange={(e) => setExpPeriod(e.target.value)} placeholder="e.g. 2024 – Present" />
                <Button
                  type="button"
                  className="bg-gradient-mint text-navy"
                  onClick={() => {
                    if (!expRole.trim() || !expCompany.trim()) return toast.error("Enter role and company");
                    actions.addWorkExperience({
                      role: expRole.trim(),
                      company: expCompany.trim(),
                      period: expPeriod.trim() || "2025 – Present",
                      description: expDesc.trim(),
                    });
                    setExpRole("");
                    setExpCompany("");
                    setExpPeriod("");
                    setExpDesc("");
                    toast.success("Work experience added!");
                  }}
                >
                  Add Experience
                </Button>
              </div>
              <Input value={expDesc} onChange={(e) => setExpDesc(e.target.value)} placeholder="Key deliverables and results..." />
              <div className="grid gap-3 md:grid-cols-2">
                {state.myPassport.workExperience.map((w) => (
                  <Card key={w.id} className="p-3.5">
                    <div className="flex justify-between text-sm font-semibold text-navy">
                      <span>{w.role}</span>
                      <span className="text-xs text-muted-foreground">{w.period}</span>
                    </div>
                    <p className="text-xs text-primary">{w.company}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{w.description}</p>
                  </Card>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* WALLET SUMMARY */}
          <TabsContent value="wallet" className="mt-6">
            <Card className="p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase text-muted-foreground">EcoCash Wallet Available Balance</p>
                <p className="font-display text-3xl font-bold text-forest">${wallet.availableBalance.toFixed(2)} USD</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Total Earnings: ${wallet.totalEarnings.toFixed(2)} · Pending: ${wallet.pendingPayments.toFixed(2)}
                </p>
              </div>
              <Button asChild className="bg-gradient-mint text-navy">
                <Link to="/wallet">Open Full EcoCash Wallet →</Link>
              </Button>
            </Card>
          </TabsContent>

          {user && (
            <>
              <TabsContent value="referrals" className="mt-6">
                <ReferralCard userId={user.id} />
              </TabsContent>
              <TabsContent value="agency" className="mt-6">
                <AgencyManager userId={user.id} />
              </TabsContent>
            </>
          )}
        </Tabs>

        {sharing && (
          <ShareServiceDialog
            open={!!sharing}
            onOpenChange={(next) => {
              if (!next) setSharing(null);
            }}
            service={sharing}
            sellerName={displayName}
            sellerAvatarUrl={profile?.avatar_url}
            isOwner={true}
          />
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
