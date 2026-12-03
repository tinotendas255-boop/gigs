import { useEffect, useState, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useEcosystem } from "@/lib/ecosystemStore";
import { callEcoAi, type EmployerJob, type EmploymentType } from "@/lib/ecosystem";
import { COURSES } from "@/lib/coursesData";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { ZIM_CITIES } from "@/lib/cities";
import { toast } from "sonner";
import {
  Plus,
  MapPin,
  Gavel,
  Search,
  X,
  MessageCircle,
  Sparkles,
  Building2,
  Loader2,
  CheckCircle2,
  GraduationCap,
} from "lucide-react";
import { waLink } from "@/lib/whatsapp";

const Jobs = () => {
  const { user } = useAuth();
  const { state, actions } = useEcosystem();
  const nav = useNavigate();
  const [dbJobs, setDbJobs] = useState<
    Array<{
      id: string;
      title: string;
      description: string;
      category: string;
      city: string | null;
      location: string | null;
      budget: number;
      worker_type: string;
      buyer_id: string;
      created_at: string;
    }>
  >([]);
  const [bidCounts, setBidCounts] = useState<Map<string, number>>(new Map());
  const [buyerProfiles, setBuyerProfiles] = useState<
    Map<string, { user_id: string; full_name: string; phone: string | null; avatar_url: string | null }>
  >(new Map());
  const [filterCat, setFilterCat] = useState<string>("");
  const [filterCity, setFilterCity] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("");
  const [filterEmpType, setFilterEmpType] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [minBudget, setMinBudget] = useState<string>("");
  const [open, setOpen] = useState(false);

  // Apply modal for EmployerJob
  const [applyJob, setApplyJob] = useState<EmployerJob | null>(null);
  const [coverNote, setCoverNote] = useState("");
  const [proposedRate, setProposedRate] = useState("");
  const [fitAnalysis, setFitAnalysis] = useState<string | null>(null);
  const [fitLoading, setFitLoading] = useState(false);

  const load = async () => {
    let q = supabase.from("job_requests").select("*").eq("status", "open").order("created_at", { ascending: false });
    if (filterCat) q = q.eq("category", filterCat);
    if (filterCity) q = q.eq("city", filterCity);
    if (filterType) q = q.eq("worker_type", filterType);
    if (minBudget) q = q.gte("budget", Number(minBudget));
    if (search) q = q.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    const { data } = await q;
    setDbJobs(data ?? []);
    if (data?.length) {
      const ids = data.map((j) => j.id);
      const { data: bids } = await supabase.from("bids").select("job_request_id").in("job_request_id", ids);
      const map = new Map<string, number>();
      (bids ?? []).forEach((b) => map.set(b.job_request_id, (map.get(b.job_request_id) ?? 0) + 1));
      setBidCounts(map);

      const buyerIds = [...new Set(data.map((j) => j.buyer_id).filter(Boolean))];
      if (buyerIds.length) {
        const { data: profs } = await supabase.from("profiles").select("user_id,full_name,phone,avatar_url").in("user_id", buyerIds);
        setBuyerProfiles(new Map((profs ?? []).map((p) => [p.user_id, p])));
      }
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCat, filterCity, filterType, minBudget]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const post = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const cat = String(fd.get("category"));
    const c = getCategory(cat);
    if (!c) return toast.error("Pick a category");

    if (!user) {
      actions.postEmployerJob({
        companyName: state.employerProfile.companyName,
        title: String(fd.get("title")),
        employmentType: "Short-term Gig",
        category: cat,
        description: String(fd.get("description")),
        requiredSkills: [c.name],
        minLevel: 2,
        budgetUsd: Number(fd.get("budget")),
        budgetPeriod: "fixed",
        city: String(fd.get("city")) || "Harare",
        remoteAllowed: true,
      });
      toast.success("Job posted!");
      setOpen(false);
      return;
    }

    const { error } = await supabase.from("job_requests").insert({
      buyer_id: user.id,
      title: String(fd.get("title")),
      description: String(fd.get("description")),
      budget: Number(fd.get("budget")),
      category: cat,
      worker_type: c.workerType,
      city: String(fd.get("city")) || null,
      location: String(fd.get("location")) || null,
    });
    if (error) return toast.error(error.message);
    toast.success("Job posted! Freelancers will get a notification.");
    setOpen(false);
    load();
  };

  const filteredEmployerJobs = state.employerJobs.filter((j) => {
    if (filterCat && j.category !== filterCat) return false;
    if (filterCity && j.city !== filterCity) return false;
    if (filterEmpType && j.employmentType !== filterEmpType) return false;
    if (minBudget && j.budgetUsd < Number(minBudget)) return false;
    if (search) {
      const ql = search.toLowerCase();
      const skillMatch = j.requiredSkills.some((sk) => sk.toLowerCase().includes(ql));
      if (
        !j.title.toLowerCase().includes(ql) &&
        !j.description.toLowerCase().includes(ql) &&
        !j.companyName.toLowerCase().includes(ql) &&
        !skillMatch
      ) {
        return false;
      }
    }
    return true;
  });

  const analyzeMyFit = async (job: EmployerJob) => {
    setFitLoading(true);
    setFitAnalysis(null);
    try {
      const data = await callEcoAi<{ reply: string }>("coach", {
        mode: "cv",
        prompt: `Analyze my fit for "${job.title}" (${job.employmentType}) requiring [${job.requiredSkills.join(", ")}]. List my matched skills, missing skills I should learn next, and draft a 3-sentence application pitch.`,
        context: job,
        userProfile: {
          fullName: state.myPassport.fullName,
          overallLevel: state.myPassport.overallLevel,
          skills: state.myPassport.skills,
          certificates: state.certificates.map((c) => c.courseTitle),
        },
      });
      setFitAnalysis(data.reply);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ECO AI failed");
    } finally {
      setFitLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy md:text-3xl">
              Jobs, Projects & Gigs
            </h1>
            <p className="text-sm text-muted-foreground md:text-base">
              Full-time, part-time, temporary, freelance projects & reverse-bidding gigs.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/employer">
                <Building2 className="mr-1.5 h-4 w-4" /> Employer AI Ranking
              </Link>
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-mint text-navy">
                  <Plus className="mr-1 h-4 w-4" /> Post a job
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader><DialogTitle>Post a job request</DialogTitle></DialogHeader>
                <form onSubmit={post} className="space-y-3">
                  <div><Label>Title</Label><Input name="title" required maxLength={120} /></div>
                  <div>
                    <Label>Category</Label>
                    <Select name="category" required>
                      <SelectTrigger><SelectValue placeholder="Pick a category" /></SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Description</Label><Textarea name="description" rows={4} required maxLength={2000} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Budget (USD)</Label><Input name="budget" type="number" min="1" step="0.01" required /></div>
                    <div>
                      <Label>City</Label>
                      <Select name="city">
                        <SelectTrigger><SelectValue placeholder="Pick city" /></SelectTrigger>
                        <SelectContent>
                          {ZIM_CITIES.map((c) => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div><Label>Location detail (optional)</Label><Input name="location" placeholder="Avondale, Harare" /></div>
                  <Button type="submit" className="w-full bg-gradient-mint text-navy">Post job</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card className="mb-5 p-3 md:p-4">
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search jobs & skills..." className="pl-9" />
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
            <Select value={filterEmpType || "all"} onValueChange={(v) => setFilterEmpType(v === "all" ? "" : v)}>
              <SelectTrigger><SelectValue placeholder="Employment type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All job types</SelectItem>
                {(["Full-time", "Part-time", "Temporary", "Freelance Project", "Short-term Gig"] as EmploymentType[]).map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterCat || "all"} onValueChange={(v) => setFilterCat(v === "all" ? "" : v)}>
              <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {CATEGORIES.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterCity || "all"} onValueChange={(v) => setFilterCity(v === "all" ? "" : v)}>
              <SelectTrigger><SelectValue placeholder="City" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All cities</SelectItem>
                {ZIM_CITIES.map((c) => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterType || "all"} onValueChange={(v) => setFilterType(v === "all" ? "" : v)}>
              <SelectTrigger><SelectValue placeholder="Worker type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any worker</SelectItem>
                <SelectItem value="skilled">Skilled</SelectItem>
                <SelectItem value="unskilled">Hands-on</SelectItem>
              </SelectContent>
            </Select>
            <Input type="number" min={0} placeholder="Min budget $" value={minBudget} onChange={(e) => setMinBudget(e.target.value)} />
          </div>
          {(filterCat || filterCity || filterType || filterEmpType || minBudget || search) && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => {
                setFilterCat("");
                setFilterCity("");
                setFilterType("");
                setFilterEmpType("");
                setMinBudget("");
                setSearch("");
              }}
            >
              <X className="mr-1 h-3 w-3" /> Clear filters
            </Button>
          )}
        </Card>

        <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing <strong className="text-foreground">{filteredEmployerJobs.length}</strong> active opportunit{filteredEmployerJobs.length === 1 ? "y" : "ies"}
          </span>
          <Link to="/learn" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
            <GraduationCap className="h-3.5 w-3.5" /> Level up skills in Learn & Earn
          </Link>
        </div>

        {/* Employer & Ecosystem Jobs */}
        <div className="mb-6 space-y-3">
          {filteredEmployerJobs.length === 0 ? (
            <Card className="border-dashed bg-muted/30 p-10 text-center">
              <p className="text-sm text-muted-foreground">No jobs match your current filters.</p>
            </Card>
          ) : (
            filteredEmployerJobs.map((j) => {
              const alreadyApplied = state.applications.some((a) => a.jobId === j.id);
              const matchedCourse = COURSES.find((c) =>
                j.requiredSkills.some((sk) => sk.toLowerCase() === c.skillName.toLowerCase())
              );
              return (
                <Card key={j.id} className="p-5 transition-smooth hover:-translate-y-0.5 hover:shadow-card">
                  <div className="grid gap-4 md:grid-cols-[1fr_200px] md:items-start">
                    <div className="min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                        <Badge className="bg-primary text-navy">{j.employmentType}</Badge>
                        <span className="font-semibold text-foreground">{j.companyName}</span>
                        <span className="text-muted-foreground">· Min Level {j.minLevel}</span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-navy">{j.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{j.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {j.requiredSkills.map((sk) => (
                          <span
                            key={sk}
                            className="rounded border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0" /> {j.city} {j.remoteAllowed ? "· Remote OK" : ""}
                        </span>
                        {matchedCourse && (
                          <Link
                            to={`/learn/${matchedCourse.slug}`}
                            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                          >
                            <GraduationCap className="h-3.5 w-3.5 shrink-0" /> Train with {matchedCourse.skillName} course
                          </Link>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-start gap-2.5 md:items-end">
                      <div className="md:text-right">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Budget</p>
                        <p className="font-display text-2xl font-bold tabular-nums text-forest">
                          ${j.budgetUsd}
                          <span className="text-xs font-normal text-muted-foreground">/{j.budgetPeriod}</span>
                        </p>
                      </div>
                      <Button
                        size="sm"
                        className="w-full whitespace-nowrap bg-gradient-mint text-navy md:w-auto"
                        disabled={alreadyApplied}
                        onClick={() => {
                          setApplyJob(j);
                          setProposedRate(String(j.budgetUsd));
                          setFitAnalysis(null);
                        }}
                      >
                        {alreadyApplied ? (
                          <>
                            <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Applied
                          </>
                        ) : (
                          "Apply & Check AI Fit"
                        )}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* Supabase Reverse Bidding Jobs */}
        {dbJobs.length > 0 && (
          <div className="grid gap-3">
            {dbJobs.map((j) => {
              const cat = getCategory(j.category);
              const buyer = buyerProfiles.get(j.buyer_id);
              const wa = waLink(buyer?.phone, `Hi ${buyer?.full_name ?? ""}, I'm interested in your "${j.title}" job on Gigs.`);
              return (
                <Card key={j.id} className="p-5 transition-smooth hover:-translate-y-0.5 hover:shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <Link to={`/jobs/${j.id}`} className="flex-1 min-w-[220px]">
                      <div className="mb-1 flex flex-wrap gap-2">
                        <Badge variant="secondary">{cat?.name ?? j.category}</Badge>
                        <Badge className="bg-primary text-navy">{j.worker_type}</Badge>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-navy">{j.title}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{j.description}</p>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                        {j.city && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {j.city}</span>}
                        <span className="flex items-center gap-1"><Gavel className="h-3 w-3" /> {bidCounts.get(j.id) ?? 0} bids</span>
                      </div>
                    </Link>
                    <div className="flex flex-col items-end gap-2">
                      <div className="text-right">
                        <p className="text-xs uppercase text-muted-foreground">Budget</p>
                        <p className="font-display text-2xl font-bold text-forest">${Number(j.budget).toFixed(0)}</p>
                      </div>
                      {wa && (
                        <a
                          href={wa}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1.5 rounded-md border border-[#25D366] bg-[#25D366] px-3 py-1.5 text-xs font-medium text-white transition hover:opacity-90"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Apply & ECO AI Fit Modal */}
        <Dialog open={!!applyJob} onOpenChange={(o) => !o && setApplyJob(null)}>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            {applyJob && (
              <>
                <DialogHeader>
                  <DialogTitle>Apply: {applyJob.title}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={fitLoading}
                    onClick={() => analyzeMyFit(applyJob)}
                  >
                    {fitLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-2 h-4 w-4 text-primary" />
                    )}
                    Analyze My Fit & Draft Pitch with ECO AI
                  </Button>

                  {fitAnalysis && (
                    <Card className="border-primary/30 bg-primary/5 p-3.5 text-xs whitespace-pre-wrap leading-relaxed">
                      {fitAnalysis}
                    </Card>
                  )}

                  <div>
                    <Label>Proposed Rate (USD)</Label>
                    <Input
                      type="number"
                      min="1"
                      value={proposedRate}
                      onChange={(e) => setProposedRate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Application Cover Note</Label>
                    <Textarea
                      rows={4}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Highlight your verified skills, portfolio projects, and delivery timeline..."
                    />
                  </div>
                  <Button
                    className="w-full bg-gradient-mint text-navy"
                    onClick={() => {
                      actions.applyToJob(
                        applyJob.id,
                        coverNote || "Interested and ready to deliver.",
                        Number(proposedRate) || applyJob.budgetUsd
                      );
                      toast.success("Application submitted!");
                      setApplyJob(null);
                      setCoverNote("");
                    }}
                  >
                    Submit Application
                  </Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default Jobs;
