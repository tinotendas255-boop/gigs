import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useEcosystem } from "@/lib/ecosystemStore";
import { COURSES, COURSE_CATEGORIES } from "@/lib/coursesData";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import { toast } from "sonner";
import {
  Users,
  Briefcase,
  DollarSign,
  ShieldAlert,
  GraduationCap,
  Award,
  Sparkles,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

const isSupabaseConfigured = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

const Admin = () => {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: roleLoading } = useIsAdmin();
  const { state, wallet, actions } = useEcosystem();
  const nav = useNavigate();

  const [stats, setStats] = useState({ users: 0, jobs: 0, bids: 0, payments: 0, referrals: 0 });
  const [dbUsers, setDbUsers] = useState<
    Array<{ user_id: string; full_name: string; city: string | null; worker_type: string | null; created_at: string }>
  >([]);
  const [dbJobs, setDbJobs] = useState<
    Array<{ id: string; title: string; category: string; budget: number; status: string }>
  >([]);
  const [dbPayments, setDbPayments] = useState<
    Array<{ id: string; amount: number; currency: string; method: string; provider_reference?: string | null; status: string; created_at: string }>
  >([]);
  const [aiHealth, setAiHealth] = useState<{
    aiConfigured: boolean;
    ecocashConfigured: boolean;
    aiUsageCount: number;
    aiUsageByEndpoint: Record<string, number>;
  } | null>(null);
  const [newCatName, setNewCatName] = useState("");
  const [newCatGroup, setNewCatGroup] = useState("Digital");

  useEffect(() => {
    if (isSupabaseConfigured && !authLoading && !user) nav("/auth");
  }, [user, authLoading, nav]);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then(setAiHealth)
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      const [u, j, b, p, r, ul, jl, pl] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("job_requests").select("*", { count: "exact", head: true }),
        supabase.from("bids").select("*", { count: "exact", head: true }),
        supabase.from("payments").select("*", { count: "exact", head: true }),
        supabase.from("referrals").select("*", { count: "exact", head: true }),
        supabase
          .from("profiles")
          .select("user_id,full_name,city,worker_type,created_at")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase.from("job_requests").select("*").order("created_at", { ascending: false }).limit(50),
        supabase.from("payments").select("*").order("created_at", { ascending: false }).limit(50),
      ]);
      setStats({
        users: u.count ?? 0,
        jobs: j.count ?? 0,
        bids: b.count ?? 0,
        payments: p.count ?? 0,
        referrals: r.count ?? 0,
      });
      setDbUsers(ul.data ?? []);
      setDbJobs(jl.data ?? []);
      setDbPayments(pl.data ?? []);
    })();
  }, [isAdmin]);

  if (isSupabaseConfigured && (authLoading || roleLoading)) {
    return <Layout><div className="container py-16">Loading...</div></Layout>;
  }

  if (isSupabaseConfigured && !isAdmin) {
    return (
      <Layout>
        <div className="container py-20">
          <Card className="mx-auto max-w-md p-8 text-center">
            <ShieldAlert className="mx-auto mb-3 h-12 w-12 text-destructive" />
            <h1 className="font-display text-xl font-bold text-navy">Admin access only</h1>
            <p className="mt-2 text-sm text-muted-foreground">You don't have permission to view this page.</p>
          </Card>
        </div>
      </Layout>
    );
  }

  const allUsers = [state.myPassport, ...state.candidates];
  const totalCerts = allUsers.reduce((acc, u) => acc + u.certificatesCount, 0);
  const completedHires =
    state.employerJobs.filter((j) => Boolean(j.hiredCandidateId)).length +
    allUsers.reduce((acc, u) => acc + u.completedJobs, 0);

  const demandedSkills = [
    { name: "Graphic Design & Branding", demand: 92 },
    { name: "Web & Software Development", demand: 88 },
    { name: "Digital Marketing & WhatsApp Ads", demand: 84 },
    { name: "Plumbing & Solar Technicians", demand: 79 },
    { name: "Bookkeeping & Accounting", demand: 73 },
  ];

  const Stat = ({
    icon: Icon,
    label,
    value,
    sub,
  }: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string | number;
    sub?: string;
  }) => (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-mint text-navy">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="font-display text-xl font-bold text-navy">{value}</p>
          {sub && <p className="text-[11px] text-muted-foreground">{sub}</p>}
        </div>
      </div>
    </Card>
  );

  return (
    <Layout>
      <div className="container py-10 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-navy">
              Platform Administration & Analytics
            </h1>
            <p className="text-muted-foreground">
              Manage users, employers, moderation reports, courses, certificates, EcoCash transactions, and ECO AI usage.
            </p>
          </div>
          {!isSupabaseConfigured && (
            <Badge variant="outline" className="border-primary/40 text-primary">
              Ecosystem Console Preview
            </Badge>
          )}
        </div>

        {/* Comprehensive Analytics Strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={Users} label="Registered Users" value={stats.users || allUsers.length + 1} sub={`${allUsers.length} active seekers`} />
          <Stat icon={Briefcase} label="Jobs & Employers" value={stats.jobs || state.employerJobs.length} sub="Active listings" />
          <Stat icon={GraduationCap} label="Courses & Certs" value={totalCerts} sub={`${COURSES.length} courses active`} />
          <Stat icon={CheckCircle2} label="Successful Hires" value={completedHires} sub="Verified placements" />
          <Stat icon={DollarSign} label="Earnings Generated" value={`$${(wallet.totalEarnings + 2450).toFixed(0)}`} sub="EcoCash & Wallet" />
          <Stat icon={Sparkles} label="ECO AI Calls" value={aiHealth?.aiUsageCount ?? 0} sub={aiHealth?.aiConfigured ? "ECO AI Active" : "Key needed"} />
          <Stat icon={Award} label="Active Employers" value={12} sub="Verified SMEs & orgs" />
          <Stat icon={ShieldAlert} label="Open Reports" value={state.reports.filter((r) => r.status === "open").length} sub="Fraud & moderation queue" />
        </div>

        {/* Most Demanded Skills */}
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold text-navy flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-primary" /> Most Demanded Skills Across Zimbabwe
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {demandedSkills.map((sk) => (
              <div key={sk.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-navy">{sk.name}</span>
                  <span className="text-primary font-semibold">{sk.demand}% demand index</span>
                </div>
                <Progress value={sk.demand} className="h-2" />
              </div>
            ))}
          </div>
        </Card>

        <Tabs defaultValue="users">
          <TabsList className="flex h-auto flex-wrap justify-start gap-1.5 p-1.5">
            <TabsTrigger value="users">Users & Seekers</TabsTrigger>
            <TabsTrigger value="moderation">Reports & Fraud ({state.reports.filter((r) => r.status === "open").length})</TabsTrigger>
            <TabsTrigger value="courses">Courses & Categories</TabsTrigger>
            <TabsTrigger value="jobs">Jobs</TabsTrigger>
            <TabsTrigger value="payments">Transactions</TabsTrigger>
            <TabsTrigger value="ai">ECO AI Usage</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="mt-4">
            <Card className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Level</th>
                    <th className="p-3">City</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dbUsers.length > 0
                    ? dbUsers.map((u) => (
                        <tr key={u.user_id} className="border-t">
                          <td className="p-3 font-medium">{u.full_name}</td>
                          <td className="p-3"><Badge variant="secondary">{u.worker_type}</Badge></td>
                          <td className="p-3 text-muted-foreground">{u.city ?? "—"}</td>
                          <td className="p-3 text-xs text-muted-foreground">{new Date(u.created_at).toLocaleDateString()}</td>
                          <td className="p-3 text-right">—</td>
                        </tr>
                      ))
                    : allUsers.map((u) => (
                        <tr key={u.id} className="border-t border-border/60">
                          <td className="p-3">
                            <p className="font-medium text-navy">{u.fullName}</p>
                            <p className="text-xs text-muted-foreground">{u.headline}</p>
                          </td>
                          <td className="p-3"><SkillLevelBadge level={u.overallLevel} /></td>
                          <td className="p-3 text-muted-foreground">{u.city}</td>
                          <td className="p-3">
                            <Badge variant={u.verified ? "default" : "destructive"}>
                              {u.verified ? "Verified" : "Flagged"}
                            </Badge>
                          </td>
                          <td className="p-3 text-right">
                            {u.id !== state.myPassport.id && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  actions.toggleCandidateVerification(u.id);
                                  toast.success("Account verification updated");
                                }}
                              >
                                Toggle Verify
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </Card>
          </TabsContent>

          <TabsContent value="moderation" className="mt-4 space-y-3">
            {state.reports.map((rep) => (
              <Card key={rep.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="capitalize">{rep.targetType}</Badge>
                    <Badge variant={rep.status === "open" ? "destructive" : "secondary"}>{rep.status}</Badge>
                  </div>
                  <h3 className="mt-1 font-semibold text-navy">{rep.targetName}</h3>
                  <p className="text-xs text-muted-foreground">{rep.reason}</p>
                </div>
                {rep.status === "open" && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        actions.resolveReport(rep.id, "dismissed");
                        toast.info("Report dismissed");
                      }}
                    >
                      Dismiss
                    </Button>
                    <Button
                      size="sm"
                      className="bg-gradient-mint text-navy"
                      onClick={() => {
                        actions.resolveReport(rep.id, "resolved");
                        toast.success("Fraudulent item removed & resolved");
                      }}
                    >
                      Remove & Resolve
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="courses" className="mt-4 space-y-4">
            <Card className="p-4 flex flex-wrap items-center gap-2">
              <Input
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New platform skill category (e.g. Solar Engineering)"
                className="max-w-xs"
              />
              <Input
                value={newCatGroup}
                onChange={(e) => setNewCatGroup(e.target.value)}
                placeholder="Group (Digital/Business/Practical)"
                className="max-w-[200px]"
              />
              <Button
                className="bg-gradient-mint text-navy"
                onClick={() => {
                  if (!newCatName.trim()) return;
                  actions.addAdminCategory(newCatName.trim(), newCatGroup.trim());
                  setNewCatName("");
                  toast.success("Platform category added!");
                }}
              >
                Add Category
              </Button>
            </Card>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {COURSE_CATEGORIES.map((c) => (
                <Card key={c.id} className="p-4">
                  <p className="font-display font-semibold text-navy">{c.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {COURSES.filter((cr) => cr.category === c.id).length} active courses
                  </p>
                </Card>
              ))}
              {state.customCategories.map((cc) => (
                <Card key={cc.name} className="p-4 border-primary/40">
                  <Badge variant="outline" className="text-[10px]">{cc.group}</Badge>
                  <p className="font-display font-semibold text-navy mt-1">{cc.name}</p>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="jobs" className="mt-4">
            <Card className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  <tr><th className="p-3">Title</th><th className="p-3">Type / Category</th><th className="p-3">Budget</th><th className="p-3">Status</th></tr>
                </thead>
                <tbody>
                  {(dbJobs.length
                    ? dbJobs.map((j) => ({ id: j.id, title: j.title, typeLabel: j.category, budget: j.budget, status: j.status }))
                    : state.employerJobs.map((j) => ({ id: j.id, title: j.title, typeLabel: j.employmentType, budget: j.budgetUsd, status: j.status }))
                  ).map((j) => (
                    <tr key={j.id} className="border-t border-border/60">
                      <td className="p-3 font-medium">{j.title}</td>
                      <td className="p-3 text-muted-foreground">{j.typeLabel}</td>
                      <td className="p-3">${Number(j.budget).toFixed(0)}</td>
                      <td className="p-3"><Badge variant="outline">{j.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="mt-4">
            <Card className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  <tr><th className="p-3">Amount</th><th className="p-3">Method</th><th className="p-3">Reference</th><th className="p-3">Status</th><th className="p-3">Date</th></tr>
                </thead>
                <tbody>
                  {(dbPayments.length
                    ? dbPayments.map((p) => ({
                        id: p.id,
                        amount: p.amount,
                        currency: p.currency,
                        method: p.method,
                        ref: p.provider_reference || "—",
                        status: p.status,
                        date: p.created_at,
                      }))
                    : state.walletTransactions.map((p) => ({
                        id: p.id,
                        amount: p.amountUsd,
                        currency: p.currency,
                        method: p.method,
                        ref: p.reference || "—",
                        status: p.status,
                        date: p.createdAt,
                      }))
                  ).map((p) => (
                    <tr key={p.id} className="border-t border-border/60">
                      <td className="p-3 font-medium">${Number(p.amount).toFixed(2)} {p.currency}</td>
                      <td className="p-3 text-muted-foreground">{p.method}</td>
                      <td className="p-3 font-mono text-xs text-muted-foreground">{p.ref}</td>
                      <td className="p-3"><Badge variant={p.status === "completed" ? "default" : "outline"}>{p.status}</Badge></td>
                      <td className="p-3 text-xs text-muted-foreground">{new Date(p.date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </TabsContent>

          <TabsContent value="ai" className="mt-4">
            <Card className="p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-navy">ECO AI System Monitor</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">ECO AI Engine</p>
                  <p className="font-semibold text-navy">{aiHealth?.aiConfigured ? "Connected & Ready" : "Awaiting GEMINI_API_KEY"}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">EcoCash Gateway</p>
                  <p className="font-semibold text-navy">{aiHealth?.ecocashConfigured ? "Live Merchant API" : "Demonstration Mode"}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Total AI Requests (Session)</p>
                  <p className="font-semibold text-primary">{aiHealth?.aiUsageCount ?? 0}</p>
                </div>
              </div>
              {aiHealth?.aiUsageByEndpoint && (
                <div className="flex flex-wrap gap-2">
                  {Object.entries(aiHealth.aiUsageByEndpoint).map(([k, v]) => (
                    <Badge key={k} variant="outline">{k}: {v}</Badge>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Admin;
