import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState, FormEvent } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useEcosystem } from "@/lib/ecosystemStore";
import { SKILL_LEVELS, type EmploymentType } from "@/lib/ecosystem";
import { COURSES } from "@/lib/coursesData";
import {
  Search,
  Sparkles,
  ShieldCheck,
  Zap,
  ArrowRight,
  FileText,
  GraduationCap,
  UserCheck,
  ChevronRight,
  Building2,
  Wallet,
  MapPin,
  Star,
  Clock,
  Briefcase,
} from "lucide-react";
import { NearbyWorkersMap } from "@/components/NearbyWorkersMap";
import heroWorkspace from "@/assets/hero-workspace.jpg";
import { getCoursePhoto } from "@/lib/realPhotos";

const POPULAR = ["UI/UX Design", "Web Development", "Bookkeeping", "Plumbing", "AI Tools"];
const JOB_TYPE_FILTERS: Array<"All" | EmploymentType> = [
  "All",
  "Full-time",
  "Part-time",
  "Freelance Project",
  "Short-term Gig",
  "Temporary",
];

const FEATURED_COURSE_SLUGS = [
  "graphic-design",
  "web-development",
  "bookkeeping",
  "plumbing",
];

const Index = () => {
  const nav = useNavigate();
  const { user } = useAuth();
  const { state } = useEcosystem();
  const [q, setQ] = useState("");
  const [activeJobType, setActiveJobType] = useState<"All" | EmploymentType>("All");
  const [profile, setProfile] = useState<{
    full_name: string;
    avatar_url: string | null;
    bio: string | null;
    city: string | null;
    phone: string | null;
  } | null>(null);

  useEffect(() => {
    if (!user) return setProfile(null);
    supabase
      .from("profiles")
      .select("full_name,avatar_url,bio,city,phone")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data));
  }, [user]);

  const filteredJobs = useMemo(() => {
    if (activeJobType === "All") return state.employerJobs;
    return state.employerJobs.filter((j) => j.employmentType === activeJobType);
  }, [state.employerJobs, activeJobType]);

  const featuredCourses = useMemo(
    () =>
      FEATURED_COURSE_SLUGS.map((slug) => COURSES.find((c) => c.slug === slug)).filter(
        (c): c is NonNullable<typeof c> => Boolean(c)
      ),
    []
  );

  const profileProgress = useMemo(() => {
    if (profile) {
      const fields = [profile.full_name, profile.avatar_url, profile.bio, profile.city, profile.phone];
      return Math.round((fields.filter(Boolean).length / fields.length) * 100);
    }
    const fields = [
      state.myPassport.fullName,
      state.myPassport.headline,
      state.myPassport.city,
      state.myPassport.skills.length > 0,
      state.certificates.length > 0,
    ];
    return Math.round((fields.filter(Boolean).length / fields.length) * 100);
  }, [profile, state.myPassport, state.certificates.length]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    nav(`/browse?q=${encodeURIComponent(q)}`);
  };

  const greetingName =
    profile?.full_name?.split(" ")[0] ??
    user?.email?.split("@")[0] ??
    state.myPassport.fullName.split(" ")[0];

  const currentLevelMeta = SKILL_LEVELS[state.myPassport.overallLevel];

  return (
    <Layout>
      {/* Hero with real workspace photography */}
      <section className="relative overflow-hidden bg-navy text-white">
        <img
          src={heroWorkspace}
          alt="Professionals collaborating in a modern coworking office"
          width={1600}
          height={1067}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(120deg,hsl(210_52%_8%/0.93)_0%,hsl(210_50%_11%/0.84)_55%,hsl(158_50%_14%/0.88)_100%)]" />
        <div className="container relative z-10 py-14 md:py-20">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-glow">
              Skills Development & Employment Ecosystem · Zimbabwe & Africa
            </p>

            <h1 className="font-display text-3xl font-bold leading-tight text-white [text-wrap:balance] sm:text-4xl md:text-5xl">
              {user ? (
                <>
                  Welcome back, <span className="text-primary-glow">{greetingName}</span>
                </>
              ) : (
                <>
                  Learn <span className="text-primary-glow">in-demand skills</span>, prove competence &{" "}
                  <span className="text-primary-glow">earn</span>
                </>
              )}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-white/85 md:text-lg">
              Structured career courses, AI-guided assessments, verified Digital Skills Passports,
              and direct hiring with EcoCash payouts.
            </p>

            <p className="text-xs font-medium tracking-wide text-primary-glow/90">
              Learn · Practice · Get Certified · Level Up · Get Matched · Get Hired · Earn
            </p>

            <form
              onSubmit={submit}
              className="flex max-w-2xl flex-col gap-2 rounded-xl border border-white/15 bg-background p-2 shadow-card sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search courses, freelance skills, or trades..."
                  className="border-0 bg-transparent text-foreground shadow-none focus-visible:ring-0"
                />
              </div>
              <Button
                type="submit"
                className="whitespace-nowrap shrink-0 bg-gradient-mint px-6 text-navy hover:opacity-95"
              >
                Search
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                onClick={() => nav("/learn")}
                size="lg"
                className="whitespace-nowrap bg-gradient-mint text-navy shadow-soft hover:opacity-95"
              >
                <GraduationCap className="mr-2 h-4 w-4" /> Explore {COURSES.length} Courses
              </Button>
              <Button
                onClick={() => nav("/employer")}
                size="lg"
                variant="outline"
                className="whitespace-nowrap border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Building2 className="mr-2 h-4 w-4" /> Hire Verified Talent
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/75">
              <span className="font-medium text-white/90">Popular:</span>
              {POPULAR.map((t, idx) => (
                <span key={t} className="inline-flex items-center gap-3">
                  <Link
                    to={`/learn?q=${encodeURIComponent(t)}`}
                    className="underline-offset-4 transition-colors hover:text-primary-glow hover:underline"
                  >
                    {t}
                  </Link>
                  {idx < POPULAR.length - 1 && (
                    <span aria-hidden="true" className="text-white/35">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core pillars */}
      <section className="container py-10 md:py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link to="/learn" className="group block h-full">
            <Card className="flex h-full items-start gap-3.5 border-border/60 bg-gradient-card p-5 transition-smooth hover:-translate-y-0.5 hover:shadow-card">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-muted-foreground">Learn & Earn</p>
                <h3 className="mt-1 font-display text-base font-semibold text-navy">
                  {COURSES.length} Structured Courses
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  4-module curricula across Digital, Business, Practical & Pro skills.
                </p>
              </div>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-smooth group-hover:translate-x-0.5 group-hover:text-primary" />
            </Card>
          </Link>

          <Link to="/eco-ai" className="group block h-full">
            <Card className="flex h-full items-start gap-3.5 border-border/60 bg-gradient-card p-5 transition-smooth hover:-translate-y-0.5 hover:shadow-card">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-muted-foreground">ECO AI Coach</p>
                <h3 className="mt-1 font-display text-base font-semibold text-navy">
                  Assessments & CVs
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Personal tutoring, capstone rubric grading & interview prep.
                </p>
              </div>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-smooth group-hover:translate-x-0.5 group-hover:text-primary" />
            </Card>
          </Link>

          <Link to="/employer" className="group block h-full">
            <Card className="flex h-full items-start gap-3.5 border-border/60 bg-gradient-card p-5 transition-smooth hover:-translate-y-0.5 hover:shadow-card">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-muted-foreground">For Employers</p>
                <h3 className="mt-1 font-display text-base font-semibold text-navy">
                  AI Candidate Ranking
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Match verified skills, certificates, and portfolios in seconds.
                </p>
              </div>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-smooth group-hover:translate-x-0.5 group-hover:text-primary" />
            </Card>
          </Link>

          <Link to="/dashboard" className="group block h-full">
            <Card className="flex h-full items-start gap-3.5 border-border/60 bg-gradient-card p-5 transition-smooth hover:-translate-y-0.5 hover:shadow-card">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <UserCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Skills Passport · L{currentLevelMeta.level} {currentLevelMeta.name}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold tabular-nums text-navy">
                  {profileProgress}% Complete
                </h3>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-gradient-mint transition-all"
                    style={{ width: `${profileProgress}%` }}
                  />
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </section>

      {/* Latest Updated Jobs & Opportunities */}
      <section className="container pb-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy md:text-3xl">
              Latest Opportunities & Jobs
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Verified roles across Zimbabwe in Digital, Business, Practical, and Professional tracks.
            </p>
          </div>
          <Button asChild variant="ghost" size="sm" className="shrink-0 whitespace-nowrap">
            <Link to="/jobs">
              View all {state.employerJobs.length} jobs <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Employment type filter */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {JOB_TYPE_FILTERS.map((type) => {
            const active = activeJobType === type;
            return (
              <button
                type="button"
                key={type}
                onClick={() => setActiveJobType(type)}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary text-navy"
                    : "border-border bg-background text-foreground hover:border-primary/60"
                }`}
              >
                {type === "All" ? "All Opportunities" : type}
              </button>
            );
          })}
        </div>

        {filteredJobs.length === 0 ? (
          <Card className="border-dashed bg-muted/30 p-10 text-center">
            <p className="text-muted-foreground">No opportunities match this job type right now.</p>
          </Card>
        ) : (
          <div className="grid auto-rows-fr gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.slice(0, 6).map((job) => {
              const matchedCourse = COURSES.find((c) =>
                job.requiredSkills.some((sk) => sk.toLowerCase() === c.skillName.toLowerCase())
              );
              return (
                <Card
                  key={job.id}
                  className="flex h-full flex-col justify-between border-border/60 bg-gradient-card p-5 transition-smooth hover:-translate-y-0.5 hover:shadow-card"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <Badge className="bg-primary text-navy">{job.employmentType}</Badge>
                      <span className="font-medium text-muted-foreground tabular-nums">
                        Min Level {job.minLevel}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-navy">
                      {job.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-foreground/80">
                      <Briefcase className="h-3.5 w-3.5 shrink-0 text-primary" />
                      {job.companyName}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {job.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {job.requiredSkills.slice(0, 3).map((sk) => (
                        <span
                          key={sk}
                          className="rounded border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 border-t border-border/60 pt-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {job.city}
                        {job.remoteAllowed ? " · Remote OK" : ""}
                      </span>
                      <p className="font-display text-lg font-bold tabular-nums text-forest">
                        ${job.budgetUsd}
                        <span className="text-xs font-normal text-muted-foreground">
                          /{job.budgetPeriod}
                        </span>
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      {matchedCourse ? (
                        <Link
                          to={`/learn/${matchedCourse.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                          Train: {matchedCourse.skillName}
                        </Link>
                      ) : (
                        <span />
                      )}
                      <Button asChild size="sm" className="bg-gradient-mint text-navy">
                        <Link to="/jobs">Apply now</Link>
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Structured Courses */}
      <section className="border-t border-border/60 bg-muted/20 py-12">
        <div className="container">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy md:text-3xl">
                Featured Learn & Earn Courses
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                4-module curricula with checklists, graded assessments, and verified certificates.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="shrink-0 whitespace-nowrap">
              <Link to="/learn">
                Browse all {COURSES.length} courses <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.map((course) => (
              <Link key={course.slug} to={`/learn/${course.slug}`} className="group block h-full">
                <Card className="flex h-full flex-col overflow-hidden border-border/60 bg-background transition-smooth hover:-translate-y-0.5 hover:shadow-card">
                  <div className="h-32 w-full shrink-0 overflow-hidden bg-muted">
                    <img
                      src={getCoursePhoto(course.slug, course.category)}
                      alt={course.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-smooth group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                        {course.provider}
                      </p>
                      <h3 className="mt-1.5 font-display text-base font-semibold leading-snug text-navy group-hover:text-forest">
                        {course.title}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Instructor: {course.instructor.name}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
                        <span className="inline-flex items-center gap-1 font-medium text-foreground">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {course.rating.toFixed(1)}
                        </span>
                        <span>{course.lessons.length} modules</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {course.estimatedHours}h
                        </span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs font-medium">
                      <span className="text-muted-foreground">{course.difficulty}</span>
                      <span className="inline-flex items-center gap-1 text-primary">
                        Start course <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Nearby workers map */}
      <section className="container py-12">
        <NearbyWorkersMap />
      </section>

      {/* Trust */}
      <section className="border-t border-border/60 bg-muted/30 py-12">
        <div className="container grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: ShieldCheck,
              t: "Verified Competence",
              d: "Levels 1–6 earned via assessments, projects & real employer reviews.",
            },
            {
              icon: Sparkles,
              t: "ECO AI Powered",
              d: "Personal tutoring, skill evaluation, and intelligent candidate ranking.",
            },
            {
              icon: Wallet,
              t: "EcoCash Ecosystem",
              d: "Track balances, payouts, and service payments transparently.",
            },
            {
              icon: Zap,
              t: "Learn to Earn",
              d: "Bridge education directly to freelance income and full-time jobs.",
            },
          ].map((f) => (
            <div key={f.t} className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-mint shadow-soft">
                <f.icon className="h-5 w-5 text-navy" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-navy">{f.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
};

export default Index;
