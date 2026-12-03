import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COURSES, COURSE_CATEGORIES } from "@/lib/coursesData";
import { useEcosystem } from "@/lib/ecosystemStore";
import { callEcoAi, SKILL_LEVELS, type CourseCategory } from "@/lib/ecosystem";
import {
  Search,
  Sparkles,
  Flame,
  Trophy,
  Award,
  Clock,
  CheckCircle2,
  ArrowRight,
  Lock,
  Loader2,
  Star,
  BookOpen,
} from "lucide-react";
import teamPhoto from "@/assets/team-collaboration.jpg";
import { getCoursePhoto } from "@/lib/realPhotos";

type LearnFilterCategory = "all" | "power" | CourseCategory | "enrolled";

const Learn = () => {
  const { state, actions } = useEcosystem();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialCat = (searchParams.get("cat") as LearnFilterCategory | null) || "all";

  const [cat, setCat] = useState<LearnFilterCategory>(initialCat);
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [priceFilter, setPriceFilter] = useState<string>("all");
  const [search, setSearch] = useState(initialQuery);
  const [aiPathLoading, setAiPathLoading] = useState(false);
  const [aiPathAdvice, setAiPathAdvice] = useState<string | null>(null);
  const [aiPathError, setAiPathError] = useState<string | null>(null);

  useEffect(() => {
    const qParam = searchParams.get("q");
    const catParam = searchParams.get("cat") as LearnFilterCategory | null;
    if (qParam !== null) setSearch(qParam);
    if (catParam) setCat(catParam);
  }, [searchParams]);

  const powerTrackCount = useMemo(
    () => COURSES.filter((c) => c.isPowerTrack).length,
    []
  );

  const filtered = useMemo(() => {
    return COURSES.filter((c) => {
      if (cat === "power" && !c.isPowerTrack) return false;
      if (cat === "enrolled" && !state.enrollments[c.slug]) return false;
      if (cat !== "all" && cat !== "power" && cat !== "enrolled" && c.category !== cat) return false;
      if (difficultyFilter !== "all" && c.difficulty !== difficultyFilter) return false;
      if (priceFilter === "free" && c.isPremium) return false;
      if (priceFilter === "premium" && !c.isPremium) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          c.title.toLowerCase().includes(q) ||
          c.skillName.toLowerCase().includes(q) ||
          c.provider.toLowerCase().includes(q) ||
          c.introduction.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [cat, difficultyFilter, priceFilter, search, state.enrollments]);

  const recommendLearningPath = async () => {
    setAiPathLoading(true);
    setAiPathError(null);
    try {
      const data = await callEcoAi<{ reply: string }>("coach", {
        mode: "career",
        prompt:
          "Based on my current Skills Passport, recommend the top 3 courses from Digital, Business, Practical, or Professional skills that will help me earn income fastest in Zimbabwe and level up my competence.",
        userProfile: {
          fullName: state.myPassport.fullName,
          city: state.myPassport.city,
          overallLevel: state.myPassport.overallLevel,
          skills: state.myPassport.skills,
          certificates: state.certificates.map((c) => c.courseTitle),
        },
      });
      setAiPathAdvice(data.reply);
    } catch (err) {
      setAiPathError(err instanceof Error ? err.message : "Could not reach ECO AI");
    } finally {
      setAiPathLoading(false);
    }
  };

  const challengePct = Math.min(
    100,
    Math.round(
      (state.weeklyChallenge.completedLessons /
        Math.max(1, state.weeklyChallenge.targetLessons)) *
        100
    )
  );
  const levelInfo = SKILL_LEVELS[state.myPassport.overallLevel];

  return (
    <Layout>
      {/* Coursera-style Academy Hero */}
      <section className="relative overflow-hidden bg-gradient-hero py-10 text-white md:py-14">
        <div className="container">
          <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-glow">
                Learn & Earn Academy · Flagship Programming & Graphic Design Studio
              </p>
              <h1 className="font-display text-3xl font-bold leading-tight text-white [text-wrap:balance] md:text-5xl">
                Industry-grade courses built for{" "}
                <span className="text-primary-glow">real employment</span>
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-white/80 md:text-base">
                {COURSES.length} structured multi-module courses—featuring flagship 5–6 module{" "}
                <strong className="font-semibold text-white">Programming</strong> and{" "}
                <strong className="font-semibold text-white">Graphic Design</strong> studio tracks—with interactive checks, graded capstone rubrics, and verified certificates.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  onClick={recommendLearningPath}
                  disabled={aiPathLoading}
                  className="whitespace-nowrap bg-gradient-mint text-navy shadow-soft hover:opacity-95"
                >
                  {aiPathLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Ask ECO AI what to learn next
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="whitespace-nowrap border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  <Link to="/leaderboard">View Leaderboards</Link>
                </Button>
              </div>
            </div>

            {/* Right Column: Real collaboration photo + compact Learner Passport */}
            <Card className="overflow-hidden border-white/15 bg-background text-foreground shadow-card">
              <div className="h-36 w-full overflow-hidden bg-muted">
                <img
                  src={teamPhoto}
                  alt="African professionals collaborating on career skills"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Learning Passport
                  </span>
                  <span className="text-xs font-semibold text-primary">
                    Level {levelInfo.level} · {levelInfo.name}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-muted/60 p-2">
                    <Flame className="mx-auto h-4 w-4 text-amber-500" />
                    <p className="mt-1 font-display text-lg font-bold tabular-nums text-navy">
                      {state.myPassport.streakDays}d
                    </p>
                    <p className="text-[11px] text-muted-foreground">Streak</p>
                  </div>
                  <div className="rounded-lg bg-muted/60 p-2">
                    <Trophy className="mx-auto h-4 w-4 text-primary" />
                    <p className="mt-1 font-display text-lg font-bold tabular-nums text-navy">
                      {state.myPassport.xp}
                    </p>
                    <p className="text-[11px] text-muted-foreground">XP</p>
                  </div>
                  <div className="rounded-lg bg-muted/60 p-2">
                    <Award className="mx-auto h-4 w-4 text-emerald-500" />
                    <p className="mt-1 font-display text-lg font-bold tabular-nums text-navy">
                      {state.certificates.length}
                    </p>
                    <p className="text-[11px] text-muted-foreground">Certs</p>
                  </div>
                </div>
                <div className="mt-3 border-t border-border/60 pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">Weekly Challenge</span>
                    <span className="font-semibold tabular-nums text-primary">
                      +{state.weeklyChallenge.xpBonus} XP
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {state.weeklyChallenge.title}
                  </p>
                  <Progress value={challengePct} className="mt-2 h-1.5" />
                </div>
              </div>
            </Card>
          </div>

          {aiPathAdvice && (
            <Card className="mt-6 border-primary/40 bg-background p-5 text-foreground">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-display font-semibold text-navy">
                  <Sparkles className="h-4 w-4 text-primary" /> ECO AI Personalized Learning Path
                </h3>
                <Button size="sm" variant="ghost" onClick={() => setAiPathAdvice(null)}>
                  Dismiss
                </Button>
              </div>
              <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/85">
                {aiPathAdvice}
              </div>
            </Card>
          )}
          {aiPathError && (
            <Card className="mt-4 border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
              {aiPathError}
            </Card>
          )}
        </div>
      </section>

      {/* Coursera-style Catalog & Filters */}
      <section className="container py-8 md:py-10">
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: `All Courses (${COURSES.length})` },
              { id: "power", label: `Programming & Design (${powerTrackCount})` },
              ...COURSE_CATEGORIES.map((c) => ({ id: c.id, label: c.name })),
              { id: "enrolled", label: `My Learning (${Object.keys(state.enrollments).length})` },
            ].map((tab) => {
              const active = cat === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCat(tab.id as LearnFilterCategory)}
                  className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "border-primary bg-primary text-navy"
                      : "border-border bg-background text-foreground hover:border-primary/60"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_180px_180px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses, instructors, or skills..."
                className="pl-9"
              />
            </div>
            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="Beginner">Beginner</SelectItem>
                <SelectItem value="Intermediate">Intermediate</SelectItem>
                <SelectItem value="Advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priceFilter} onValueChange={setPriceFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Track Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tracks</SelectItem>
                <SelectItem value="free">Free Courses</SelectItem>
                <SelectItem value="premium">Certificate Tracks ($)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {cat === "power" && (
          <p className="mb-5 text-sm text-muted-foreground">
            Flagship 5–6 module Programming & Graphic Design tracks built with deep technical execution, studio workflows, and industry capstones.
          </p>
        )}
        {cat !== "all" && cat !== "power" && cat !== "enrolled" && (
          <p className="mb-5 text-sm text-muted-foreground">
            {COURSE_CATEGORIES.find((c) => c.id === cat)?.tagline}
          </p>
        )}

        {filtered.length === 0 ? (
          <Card className="border-dashed bg-muted/30 p-12 text-center">
            <p className="text-muted-foreground">No courses match your filters.</p>
            <Button
              variant="link"
              onClick={() => {
                setCat("all");
                setDifficultyFilter("all");
                setPriceFilter("all");
                setSearch("");
              }}
            >
              Reset all filters
            </Button>
          </Card>
        ) : (
          <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => {
              const enrollment = state.enrollments[course.slug];
              const completedCount = enrollment?.completedLessonIds.length ?? 0;
              const totalLessons = course.lessons.length;
              const pct = enrollment
                ? Math.round(
                    ((completedCount +
                      (enrollment.quizPassed ? 1 : 0) +
                      (enrollment.certificateId ? 1 : 0)) /
                      (totalLessons + 2)) *
                      100
                  )
                : 0;
              const isCertified = Boolean(enrollment?.certificateId);

              return (
                <Card
                  key={course.slug}
                  className={`flex flex-col overflow-hidden bg-card transition-smooth hover:-translate-y-0.5 hover:shadow-card ${
                    course.isPowerTrack ? "border-primary/45" : "border-border/70"
                  }`}
                >
                  <div className="h-36 w-full shrink-0 overflow-hidden bg-muted">
                    <img
                      src={getCoursePhoto(course.slug, course.category)}
                      alt={course.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      {/* Partner Academy & Rating line (clean unboxed metadata) */}
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="truncate font-medium text-foreground/80">
                          {course.provider}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <strong className="text-foreground">{course.rating.toFixed(1)}</strong>
                          <span>({course.enrolledCount.toLocaleString()})</span>
                        </span>
                      </div>

                    {course.isPowerTrack && (
                      <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                        Flagship Power Track
                      </p>
                    )}

                    <h3
                      className={`${
                        course.isPowerTrack ? "mt-1" : "mt-2"
                      } font-display text-lg font-bold leading-snug text-navy`}
                    >
                      {course.title}
                    </h3>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Instructor: {course.instructor.name}
                    </p>

                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {course.introduction}
                    </p>

                    <p className="mt-3 text-xs text-foreground/80">
                      <span className="font-semibold text-navy">Skills you&apos;ll gain:</span>{" "}
                      {course.skillsGained.slice(0, 3).join(", ")}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{course.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" /> {course.lessons.length} modules
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {course.estimatedHours} hrs
                      </span>
                      <span aria-hidden="true">·</span>
                      {course.isPremium ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                          <Lock className="h-3 w-3" /> ${course.priceUsd} Cert Track
                        </span>
                      ) : (
                        <span className="font-semibold text-primary">Free</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-border/60 pt-4">
                    {enrollment && (
                      <div className="mb-3">
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">
                            {isCertified ? "Certificate Earned" : `${completedCount}/${totalLessons} modules`}
                          </span>
                          <span className="font-semibold tabular-nums text-primary">{pct}%</span>
                        </div>
                        <Progress value={pct} className="h-1.5" />
                      </div>
                    )}

                    <Button
                      asChild
                      className={`w-full whitespace-nowrap ${
                        isCertified
                          ? "border border-emerald-500/40 bg-emerald-600/15 text-emerald-700 hover:bg-emerald-600/25 dark:text-emerald-300"
                          : "bg-gradient-mint text-navy"
                      }`}
                      onClick={() => actions.enrollInCourse(course.slug)}
                    >
                      <Link to={`/learn/${course.slug}`}>
                        {isCertified ? (
                          <>
                            <CheckCircle2 className="mr-1.5 h-4 w-4" /> View Certificate
                          </>
                        ) : enrollment ? (
                          <>
                            Continue Course <ArrowRight className="ml-1.5 h-4 w-4" />
                          </>
                        ) : (
                          <>
                            Enroll for {course.isPremium ? `$${course.priceUsd}` : "Free"}{" "}
                            <ArrowRight className="ml-1.5 h-4 w-4" />
                          </>
                        )}
                      </Link>
                    </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </Layout>
  );
};

export default Learn;
