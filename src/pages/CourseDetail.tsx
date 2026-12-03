import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { getCourseBySlug } from "@/lib/coursesData";
import { useEcosystem } from "@/lib/ecosystemStore";
import { callEcoAi, SKILL_LEVELS, type SkillLevelNumber } from "@/lib/ecosystem";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import { EcoCashDialog } from "@/components/EcoCashDialog";
import { toast } from "sonner";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Award,
  ClipboardCheck,
  Hammer,
  Loader2,
  ShieldCheck,
  Lock,
  Star,
  Copy,
  FileText,
  Printer,
  ChevronRight,
  Clock,
  GraduationCap,
} from "lucide-react";

const NOTES_STORAGE_KEY = "zimhustle_course_notes_v1";

function loadLessonNotes(key: string): string {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed[key] ?? "";
  } catch {
    return "";
  }
}

function saveLessonNotes(key: string, value: string) {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    parsed[key] = value;
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota errors
  }
}

const CourseDetail = () => {
  const { slug = "" } = useParams();
  const course = getCourseBySlug(slug);
  const { state, actions } = useEcosystem();

  const [activeTab, setActiveTab] = useState("classroom");
  const [selectedLessonIdx, setSelectedLessonIdx] = useState(0);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Inline lesson knowledge check state
  const [checkChoice, setCheckChoice] = useState<Record<string, number>>({});
  const [checkRevealed, setCheckRevealed] = useState<Record<string, boolean>>({});

  // Personal study notes
  const [noteText, setNoteText] = useState("");

  // Final exam state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Practical capstone project state
  const [projectText, setProjectText] = useState("");
  const [evaluating, setEvaluating] = useState(false);

  // Premium unlock
  const [payOpen, setPayOpen] = useState(false);
  const [unlockedPremium, setUnlockedPremium] = useState(false);

  useEffect(() => {
    if (course) {
      actions.enrollInCourse(course.slug);
      const existing = state.enrollments[course.slug];
      if (existing?.projectSubmission) {
        setProjectText(existing.projectSubmission);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.slug]);

  const activeLesson = course?.lessons[selectedLessonIdx] ?? course?.lessons[0];

  useEffect(() => {
    if (course && activeLesson) {
      setNoteText(loadLessonNotes(`${course.slug}:${activeLesson.id}`));
    }
  }, [course, activeLesson]);

  if (!course || !activeLesson) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <h1 className="font-display text-2xl font-bold text-navy">Course not found</h1>
          <Button asChild className="mt-4">
            <Link to="/learn">Back to Learn & Earn</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const enrollment = state.enrollments[course.slug] ?? {
    courseSlug: course.slug,
    enrolledAt: new Date().toISOString(),
    completedLessonIds: [],
    quizPassed: false,
  };

  const certificate = state.certificates.find((c) => c.courseSlug === course.slug);
  const userSkill = state.myPassport.skills.find(
    (s) => s.skillName.toLowerCase() === course.skillName.toLowerCase()
  );
  const currentLevel = (userSkill?.level ?? 1) as SkillLevelNumber;

  const isLocked = course.isPremium && !unlockedPremium && !enrollment.quizPassed && !certificate;

  const progressPct = Math.round(
    ((enrollment.completedLessonIds.length +
      (enrollment.quizPassed ? 1 : 0) +
      (enrollment.projectFeedback?.passed ? 1 : 0)) /
      (course.lessons.length + 2)) *
      100
  );

  const askLessonAi = async (customQuestion?: string) => {
    setAiLoading(true);
    setAiExplanation(null);
    try {
      const data = await callEcoAi<{ explanation: string }>("lesson-help", {
        courseTitle: course.title,
        lessonTitle: activeLesson.title,
        lessonContent: activeLesson.sections.map((s) => `${s.heading}: ${s.body}`).join("\n\n"),
        question: customQuestion || undefined,
        learnerLevel: SKILL_LEVELS[currentLevel].name,
      });
      setAiExplanation(data.explanation);
      if (customQuestion) setAiQuestion("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load ECO AI tutor");
    } finally {
      setAiLoading(false);
    }
  };

  const copyChecklist = async () => {
    const text = `${activeLesson.templateOrChecklist.title}\n${activeLesson.templateOrChecklist.items
      .map((item, i) => `${i + 1}. [ ] ${item}`)
      .join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Checklist copied to clipboard!");
    } catch {
      toast.info("Copy selected checklist items manually.");
    }
  };

  const handleQuizSubmit = () => {
    if (Object.keys(answers).length < course.assessmentQuestions.length) {
      return toast.error("Answer all final exam questions before submitting.");
    }
    let correct = 0;
    course.assessmentQuestions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    const score = Math.round((correct / course.assessmentQuestions.length) * 100);
    const passed = score >= 70;
    setQuizSubmitted(true);
    actions.recordQuizAttempt(course.slug, score, passed);
    if (passed) {
      toast.success(`Final Exam passed (${score}%)! Complete the Capstone Project to unlock your certificate.`);
    } else {
      toast.error(`Score ${score}%. Minimum 70% required — review the rationales below and retake.`);
    }
  };

  const handleProjectSubmit = async () => {
    if (projectText.trim().length < 25) {
      return toast.error("Please provide a thorough capstone submission (at least 25 characters).");
    }
    setEvaluating(true);
    try {
      const feedback = await callEcoAi<{
        score: number;
        passed: boolean;
        estimatedLevel: number;
        strengths: string[];
        weaknesses: string[];
        recommendations: string[];
        summary: string;
      }>("evaluate-assessment", {
        skillName: course.skillName,
        courseTitle: course.title,
        projectPrompt: `${course.practicalProjectPrompt}\n\nGrading Rubric:\n${course.capstoneRubric
          .map((r) => `- ${r.criterion} (${r.weight}%): ${r.description}`)
          .join("\n")}`,
        submissionText: projectText.trim(),
        portfolioSamples: state.myPassport.portfolioHighlights,
        currentLevel,
      });

      const cert = actions.recordProjectEvaluation(course.slug, projectText.trim(), feedback);
      if (feedback.passed) {
        if (cert) {
          toast.success("Capstone verified! Official Certificate issued and skill level updated.");
          setActiveTab("certificate");
        } else if (!enrollment.quizPassed) {
          toast.success("Capstone passed! Pass the Final Exam (>=70%) to unlock your certificate.");
        } else {
          toast.success("Capstone evaluated and saved!");
        }
      } else {
        toast.info(`ECO AI Score: ${feedback.score}/100. Review rubric feedback and resubmit (>=70).`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Evaluation failed");
    } finally {
      setEvaluating(false);
    }
  };

  const inlinePicked = checkChoice[activeLesson.id];
  const inlineShown = checkRevealed[activeLesson.id];

  return (
    <Layout>
      <div className="container py-6 md:py-8">
        {/* Breadcrumb */}
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link to="/learn" className="inline-flex items-center gap-1 font-medium text-foreground hover:text-primary">
            <ArrowLeft className="h-3.5 w-3.5" /> Learn & Earn Catalog
          </Link>
          <span aria-hidden="true">/</span>
          <span className="capitalize">{course.category} Skills</span>
          <span aria-hidden="true">/</span>
          <span className="truncate font-medium text-foreground">{course.title}</span>
        </div>

        {/* Coursera-style Course Header Banner */}
        <Card className="border-border/60 bg-gradient-hero p-6 text-white md:p-8">
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_290px]">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-primary-glow">
                <span className="font-semibold uppercase tracking-wider">{course.provider}</span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums text-white/90">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {course.rating.toFixed(1)} ({course.enrolledCount.toLocaleString()} learners)
                </span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span className="text-white/90">{course.difficulty}</span>
              </div>

              <h1 className="mt-2 font-display text-2xl font-bold leading-tight [text-wrap:balance] md:text-4xl">
                {course.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-white/85 md:text-base">
                {course.introduction}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/85">
                <div>
                  <span className="text-white/60">Instructor:</span>{" "}
                  <strong className="text-white">{course.instructor.name}</strong> ({course.instructor.title})
                </div>
                <div className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-primary-glow" />
                  <span>Approx. {course.estimatedHours} hours to complete</span>
                </div>
              </div>
            </div>

            {/* Progress Card */}
            <div className="rounded-xl border border-white/15 bg-black/25 p-4">
              <div className="flex items-center justify-between text-xs text-white/80">
                <span>Course Progress</span>
                <span className="font-bold tabular-nums text-primary-glow">{progressPct}%</span>
              </div>
              <Progress value={progressPct} className="mt-2 h-2" />
              <ul className="mt-3.5 space-y-2 text-xs text-white/85">
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      enrollment.completedLessonIds.length === course.lessons.length
                        ? "text-primary-glow"
                        : "text-white/40"
                    }`}
                  />
                  <span>
                    Modules: {enrollment.completedLessonIds.length}/{course.lessons.length} completed
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      enrollment.quizPassed ? "text-primary-glow" : "text-white/40"
                    }`}
                  />
                  <span>
                    Final Exam: {enrollment.quizPassed ? `Passed (${enrollment.quizScore}%)` : "Min 70%"}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      enrollment.projectFeedback?.passed ? "text-primary-glow" : "text-white/40"
                    }`}
                  />
                  <span>
                    Capstone Project: {enrollment.projectFeedback?.passed ? "Verified" : "Rubric Graded"}
                  </span>
                </li>
              </ul>
              <div className="mt-3 border-t border-white/15 pt-3 flex items-center justify-between text-xs">
                <span className="text-white/70">Skill Level</span>
                <SkillLevelBadge level={currentLevel} />
              </div>
            </div>
          </div>
        </Card>

        {isLocked ? (
          <Card className="mt-6 border-amber-500/40 bg-amber-500/5 p-8 text-center">
            <Lock className="mx-auto h-10 w-10 text-amber-500" />
            <h2 className="mt-3 font-display text-xl font-bold text-navy">
              Professional Certificate Track — ${course.priceUsd.toFixed(2)} USD
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
              Unlock all {course.lessons.length} graded modules, interactive checklists, ECO AI capstone grading, and an official verifiable certificate using EcoCash.
            </p>
            <Button onClick={() => setPayOpen(true)} className="mt-5 bg-gradient-mint text-navy">
              Enroll & Unlock via EcoCash (${course.priceUsd})
            </Button>
          </Card>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1.5 p-1.5 sm:w-auto">
              <TabsTrigger value="syllabus" className="whitespace-nowrap">
                <GraduationCap className="mr-1.5 h-4 w-4" /> Syllabus & Overview
              </TabsTrigger>
              <TabsTrigger value="classroom" className="whitespace-nowrap">
                <BookOpen className="mr-1.5 h-4 w-4" /> Course Modules ({course.lessons.length})
              </TabsTrigger>
              <TabsTrigger value="assessment" className="whitespace-nowrap">
                <ClipboardCheck className="mr-1.5 h-4 w-4" /> Final Exam ({course.assessmentQuestions.length}Q)
              </TabsTrigger>
              <TabsTrigger value="project" className="whitespace-nowrap">
                <Hammer className="mr-1.5 h-4 w-4" /> Capstone & Rubric
              </TabsTrigger>
              <TabsTrigger value="certificate" className="whitespace-nowrap">
                <Award className="mr-1.5 h-4 w-4" /> Certificate
              </TabsTrigger>
            </TabsList>

            {/* 1. SYLLABUS & OVERVIEW */}
            <TabsContent value="syllabus" className="mt-6 space-y-6">
              <div className="grid gap-6 lg:grid-cols-3">
                <Card className="p-6 lg:col-span-2 space-y-5">
                  <div>
                    <h2 className="font-display text-xl font-bold text-navy">What you will learn</h2>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {course.objectives.map((obj) => (
                        <div key={obj} className="flex items-start gap-2.5 text-sm text-foreground/85">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          <span>{obj}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-border/60 pt-5">
                    <h3 className="font-display text-lg font-bold text-navy">
                      Course Syllabus ({course.lessons.length} Modules)
                    </h3>
                    <div className="mt-3 space-y-3">
                      {course.lessons.map((l, idx) => {
                        const done = enrollment.completedLessonIds.includes(l.id);
                        return (
                          <div
                            key={l.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 p-4"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-primary">
                                {l.moduleTitle} · {l.lessonType} · {l.durationMinutes} min
                              </p>
                              <h4 className="mt-0.5 font-display text-base font-semibold text-navy">
                                {l.title}
                              </h4>
                              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                {l.content}
                              </p>
                            </div>
                            <Button
                              size="sm"
                              variant={done ? "outline" : "default"}
                              className={done ? "" : "bg-gradient-mint text-navy"}
                              onClick={() => {
                                setSelectedLessonIdx(idx);
                                setActiveTab("classroom");
                              }}
                            >
                              {done ? "Review Module" : "Open Module"}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </Card>

                <div className="space-y-4">
                  <Card className="p-5 space-y-3">
                    <h3 className="font-display text-base font-bold text-navy">Course Details</h3>
                    <div className="space-y-2.5 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">Academy Partner</p>
                        <p className="font-medium text-navy">{course.provider}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Prerequisites</p>
                        <p className="text-foreground/85">{course.prerequisites}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Skills You Will Gain</p>
                        <p className="font-medium text-foreground/90">
                          {course.skillsGained.join(" · ")}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Career Outcomes</p>
                        <ul className="mt-1 space-y-1 text-foreground/85">
                          {course.careerOutcomes.map((co) => (
                            <li key={co} className="flex items-center gap-1.5">
                              <ChevronRight className="h-3.5 w-3.5 text-primary" /> {co}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* 2. COURSERA-STYLE SPLIT CLASSROOM */}
            <TabsContent value="classroom" className="mt-6">
              <div className="grid items-start gap-6 lg:grid-cols-[300px_1fr]">
                {/* Left Module Navigation */}
                <Card className="p-3 space-y-1.5">
                  <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Course Modules
                  </p>
                  {course.lessons.map((l, idx) => {
                    const done = enrollment.completedLessonIds.includes(l.id);
                    const active = idx === selectedLessonIdx;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => {
                          setSelectedLessonIdx(idx);
                          setAiExplanation(null);
                        }}
                        className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                          active
                            ? "border-primary bg-primary/10"
                            : "border-transparent hover:bg-muted/60"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            done ? "bg-primary text-navy" : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {done ? "✓" : idx + 1}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-primary">
                            Module {l.moduleNumber} · {l.lessonType}
                          </p>
                          <p className="font-display text-sm font-semibold leading-snug text-navy">
                            {l.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {l.durationMinutes} min study
                          </p>
                        </div>
                      </button>
                    );
                  })}

                  <div className="border-t border-border/60 pt-2 space-y-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab("assessment")}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-muted/60"
                    >
                      <span>Final Exam ({course.assessmentQuestions.length} Questions)</span>
                      <span className={enrollment.quizPassed ? "text-primary font-semibold" : "text-muted-foreground"}>
                        {enrollment.quizPassed ? "Passed" : ">=70%"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("project")}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-muted/60"
                    >
                      <span>Graded Capstone Project</span>
                      <span className={enrollment.projectFeedback?.passed ? "text-primary font-semibold" : "text-muted-foreground"}>
                        {enrollment.projectFeedback?.passed ? "Verified" : "Rubric"}
                      </span>
                    </button>
                  </div>
                </Card>

                {/* Main Study Canvas */}
                <div className="min-w-0 space-y-5">
                  <Card className="p-6 md:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="font-semibold text-primary">
                        {activeLesson.moduleTitle} · {activeLesson.lessonType}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {activeLesson.durationMinutes} min
                      </span>
                    </div>

                    <h2 className="mt-2 font-display text-2xl font-bold text-navy">
                      {activeLesson.title}
                    </h2>

                    {/* Multi-section Structured Reading / Lecture */}
                    <div className="mt-5 space-y-5">
                      {activeLesson.sections.map((sec) => (
                        <div key={sec.heading} className="space-y-1.5">
                          <h3 className="font-display text-base font-semibold text-navy">
                            {sec.heading}
                          </h3>
                          <p className="text-sm leading-relaxed text-foreground/90 md:text-[15px]">
                            {sec.body}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Key Takeaways */}
                    <div className="mt-6 rounded-xl bg-muted/50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-primary">
                        Module Key Takeaways
                      </p>
                      <ul className="mt-2 space-y-1.5 text-sm">
                        {activeLesson.keyTakeaways.map((t) => (
                          <li key={t} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Job-Ready Checklist / Template */}
                    <div className="mt-5 rounded-xl border border-border/70 bg-background p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy">
                          <FileText className="h-3.5 w-3.5 text-primary" />
                          {activeLesson.templateOrChecklist.title}
                        </p>
                        <Button size="sm" variant="ghost" onClick={copyChecklist} className="h-7 text-xs">
                          <Copy className="mr-1 h-3.5 w-3.5" /> Copy Checklist
                        </Button>
                      </div>
                      <ul className="mt-2.5 space-y-1.5 text-xs text-muted-foreground">
                        {activeLesson.templateOrChecklist.items.map((item, i) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="font-mono font-semibold text-foreground">{i + 1}.</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Practical Hands-on Exercise */}
                    <div className="mt-5 rounded-xl border border-primary/30 bg-primary/5 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-forest">
                        Hands-On Practice Activity
                      </p>
                      <p className="mt-1 text-sm text-foreground/90">{activeLesson.practicalExercise}</p>
                    </div>

                    {/* Inline Lesson Knowledge Check */}
                    <div className="mt-5 rounded-xl border border-border/70 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-navy">
                        Module Knowledge Check (Ungraded Practice)
                      </p>
                      <p className="mt-2 text-sm font-medium text-foreground">
                        {activeLesson.checkQuestion.prompt}
                      </p>
                      <div className="mt-3 grid gap-2">
                        {activeLesson.checkQuestion.options.map((opt, oIdx) => {
                          const selected = inlinePicked === oIdx;
                          const isCorrect = activeLesson.checkQuestion.correctIndex === oIdx;
                          let cls = "border-border/70 bg-background hover:border-primary/60";
                          if (inlineShown) {
                            if (isCorrect) cls = "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
                            else if (selected) cls = "border-destructive bg-destructive/10 text-destructive";
                          } else if (selected) {
                            cls = "border-primary bg-primary/10 text-foreground";
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                setCheckRevealed((prev) => ({ ...prev, [activeLesson.id]: false }));
                                setCheckChoice((prev) => ({ ...prev, [activeLesson.id]: oIdx }));
                              }}
                              className={`rounded-lg border px-3 py-2 text-left text-xs transition ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={inlinePicked === undefined}
                          onClick={() =>
                            setCheckRevealed((prev) => ({ ...prev, [activeLesson.id]: true }))
                          }
                        >
                          Check Answer
                        </Button>
                        {inlineShown && (
                          <p className="text-xs text-muted-foreground">
                            <strong>Rationale:</strong> {activeLesson.checkQuestion.explanation}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Module Actions */}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          disabled={selectedLessonIdx === 0}
                          onClick={() => {
                            setSelectedLessonIdx((i) => Math.max(0, i - 1));
                            setAiExplanation(null);
                          }}
                        >
                          Previous Module
                        </Button>
                        <Button
                          onClick={() => {
                            actions.completeLesson(course.slug, activeLesson.id);
                            toast.success("Module completed (+30 XP)");
                            if (selectedLessonIdx < course.lessons.length - 1) {
                              setSelectedLessonIdx(selectedLessonIdx + 1);
                              setAiExplanation(null);
                            } else {
                              setActiveTab("assessment");
                            }
                          }}
                          className="bg-gradient-mint text-navy"
                        >
                          <CheckCircle2 className="mr-1.5 h-4 w-4" />
                          {selectedLessonIdx < course.lessons.length - 1
                            ? "Mark Complete & Next Module"
                            : "Mark Complete & Go to Final Exam"}
                        </Button>
                      </div>

                      <Button
                        variant="outline"
                        disabled={aiLoading}
                        onClick={() => askLessonAi()}
                      >
                        {aiLoading ? (
                          <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="mr-1.5 h-4 w-4 text-primary" />
                        )}
                        AI Worked Examples
                      </Button>
                    </div>
                  </Card>

                  {/* Personal Study Notes + ECO AI Tutor */}
                  <div className="grid gap-5 md:grid-cols-2">
                    <Card className="p-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-base font-semibold text-navy">
                          My Study Notes
                        </h3>
                        <span className="text-[11px] text-muted-foreground">Saved locally</span>
                      </div>
                      <Textarea
                        rows={4}
                        className="mt-3 text-sm"
                        value={noteText}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNoteText(val);
                          saveLessonNotes(`${course.slug}:${activeLesson.id}`, val);
                        }}
                        placeholder={`Write personal notes or client takeaways for Module ${activeLesson.moduleNumber}...`}
                      />
                    </Card>

                    <Card className="p-5">
                      <h3 className="flex items-center gap-2 font-display text-base font-semibold text-navy">
                        <Sparkles className="h-4 w-4 text-primary" /> ECO AI Lecture Tutor
                      </h3>
                      <div className="mt-3 flex gap-2">
                        <Input
                          value={aiQuestion}
                          onChange={(e) => setAiQuestion(e.target.value)}
                          placeholder={`Ask about "${activeLesson.title}"...`}
                        />
                        <Button
                          variant="secondary"
                          disabled={aiLoading || !aiQuestion.trim()}
                          onClick={() => askLessonAi(aiQuestion)}
                        >
                          Ask
                        </Button>
                      </div>
                      {aiExplanation ? (
                        <div className="mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs leading-relaxed">
                          {aiExplanation}
                        </div>
                      ) : (
                        <p className="mt-3 text-xs text-muted-foreground">
                          Need a worked Zimbabwean SME example or step-by-step explanation? Ask ECO AI here.
                        </p>
                      )}
                    </Card>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* 3. FINAL EXAM */}
            <TabsContent value="assessment" className="mt-6">
              <Card className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl font-bold text-navy">
                      Final Competence Exam ({course.assessmentQuestions.length} Scenario Questions)
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Achieve at least 70% to verify foundational competence (Level 2 Developing).
                    </p>
                  </div>
                  <div className="text-right">
                    {enrollment.quizScore !== undefined && (
                      <p
                        className={`text-sm font-semibold tabular-nums ${
                          enrollment.quizPassed ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"
                        }`}
                      >
                        Best Score: {enrollment.quizScore}% ·{" "}
                        {enrollment.quizPassed ? "Passed" : "Needs >=70%"}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground tabular-nums">
                      Answered: {Object.keys(answers).length}/{course.assessmentQuestions.length}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-5">
                  {course.assessmentQuestions.map((q, idx) => (
                    <div key={q.id} className="rounded-xl border border-border/60 p-4">
                      <p className="font-medium text-navy">
                        {idx + 1}. {q.question}
                      </p>
                      <div className="mt-3 grid gap-2">
                        {q.options.map((opt, optIdx) => {
                          const picked = answers[q.id] === optIdx;
                          const isCorrect = q.correctIndex === optIdx;
                          let cls = "border-border/60 bg-background hover:border-primary/50";
                          if (quizSubmitted) {
                            if (isCorrect) cls = "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
                            else if (picked && !isCorrect) cls = "border-destructive bg-destructive/10 text-destructive";
                          } else if (picked) {
                            cls = "border-primary bg-primary/15 text-foreground";
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => {
                                setQuizSubmitted(false);
                                setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                              }}
                              className={`rounded-lg border px-3.5 py-2.5 text-left text-sm transition ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && (
                        <p className="mt-3 text-xs text-muted-foreground">
                          <strong>Explanation:</strong> {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button onClick={handleQuizSubmit} className="bg-gradient-mint text-navy">
                    Submit Final Exam
                  </Button>
                  {enrollment.quizPassed && (
                    <Button variant="outline" onClick={() => setActiveTab("project")}>
                      Proceed to Capstone Project →
                    </Button>
                  )}
                </div>
              </Card>
            </TabsContent>

            {/* 4. CAPSTONE PROJECT & GRADING RUBRIC */}
            <TabsContent value="project" className="mt-6 space-y-6">
              <Card className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl font-bold text-navy">
                      Graded Capstone Project & ECO AI Evaluation
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Certificates are strictly awarded after passing both the Final Exam and this 100-point rubric capstone.
                    </p>
                  </div>
                  <SkillLevelBadge level={currentLevel} showFull />
                </div>

                <div className="mt-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    Capstone Project Brief
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-foreground">
                    {course.practicalProjectPrompt}
                  </p>
                </div>

                {/* 100-Point Coursera-style Grading Rubric */}
                <div className="mt-5">
                  <h3 className="text-sm font-semibold text-navy">
                    Grading Rubric (100 Points · 70+ Required to Pass)
                  </h3>
                  <div className="mt-2 overflow-x-auto rounded-xl border border-border/60">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-muted/50 text-muted-foreground">
                        <tr>
                          <th className="p-3">Criterion</th>
                          <th className="p-3 w-20 text-right">Weight</th>
                          <th className="p-3">Expectation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {course.capstoneRubric.map((r) => (
                          <tr key={r.criterion} className="border-t border-border/60">
                            <td className="p-3 font-medium text-navy">{r.criterion}</td>
                            <td className="p-3 text-right font-mono font-semibold tabular-nums text-primary">
                              {r.weight}%
                            </td>
                            <td className="p-3 text-muted-foreground">{r.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-5">
                  <Textarea
                    rows={7}
                    value={projectText}
                    onChange={(e) => setProjectText(e.target.value)}
                    placeholder="Submit your complete practical solution addressing all 4 rubric criteria above..."
                  />
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  <Button
                    onClick={handleProjectSubmit}
                    disabled={evaluating}
                    className="bg-gradient-mint text-navy"
                  >
                    {evaluating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> ECO AI Grading Capstone...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" /> Submit Capstone for Grading
                      </>
                    )}
                  </Button>
                </div>

                {enrollment.projectFeedback && (
                  <Card className="mt-6 border-border/60 bg-muted/40 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-navy">
                        ECO AI Rubric Evaluation
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span
                          className={`rounded-md px-2.5 py-1 tabular-nums ${
                            enrollment.projectFeedback.passed
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-destructive/15 text-destructive"
                          }`}
                        >
                          Score: {enrollment.projectFeedback.score}/100 ·{" "}
                          {enrollment.projectFeedback.passed ? "PASSED" : "NEEDS REVISION"}
                        </span>
                        <SkillLevelBadge
                          level={
                            Math.min(
                              6,
                              Math.max(1, enrollment.projectFeedback.estimatedLevel)
                            ) as SkillLevelNumber
                          }
                        />
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-foreground/90">
                      {enrollment.projectFeedback.summary}
                    </p>
                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                      <div>
                        <p className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400">
                          Strengths
                        </p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                          {enrollment.projectFeedback.strengths.map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase text-amber-600 dark:text-amber-400">
                          Weaknesses
                        </p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                          {enrollment.projectFeedback.weaknesses.map((w) => (
                            <li key={w}>{w}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase text-primary">Recommendations</p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                          {enrollment.projectFeedback.recommendations.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Card>
                )}
              </Card>
            </TabsContent>

            {/* 5. OFFICIAL CERTIFICATE */}
            <TabsContent value="certificate" className="mt-6">
              {certificate ? (
                <Card className="border-2 border-primary/50 bg-gradient-hero p-8 text-white shadow-card md:p-10">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-glow">
                        {course.provider}
                      </p>
                      <p className="text-xs text-white/70">Verified Skills Certificate</p>
                    </div>
                    <ShieldCheck className="h-10 w-10 text-primary-glow" />
                  </div>

                  <div className="py-8 text-center">
                    <p className="text-xs uppercase tracking-widest text-white/65">
                      This certifies that
                    </p>
                    <p className="mt-2 font-display text-3xl font-bold text-primary-glow md:text-4xl">
                      {certificate.holderName}
                    </p>
                    <p className="mt-3 text-sm text-white/80">
                      has successfully completed the online non-credit professional course
                    </p>
                    <h2 className="mt-2 font-display text-2xl font-bold text-white md:text-3xl">
                      {certificate.courseTitle}
                    </h2>
                    <p className="mx-auto mt-3 max-w-xl text-sm text-white/80">
                      Demonstrating verified competence in <strong>{certificate.skillName}</strong>{" "}
                      across {course.estimatedHours} study hours, passing the Final Exam and{" "}
                      100-point Capstone Rubric (Capstone Score:{" "}
                      <strong className="tabular-nums">{certificate.score}%</strong>).
                    </p>
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-4 border-t border-white/15 pt-5 text-xs text-white/75">
                    <div>
                      <p className="font-semibold text-white">{course.instructor.name}</p>
                      <p>{course.instructor.title}</p>
                    </div>
                    <div className="text-right">
                      <p>
                        Verification ID:{" "}
                        <strong className="font-mono text-white">{certificate.verificationCode}</strong>
                      </p>
                      <p>Issued {new Date(certificate.issuedAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Button
                      variant="outline"
                      className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                      onClick={() => window.print()}
                    >
                      <Printer className="mr-1.5 h-4 w-4" /> Print / Save PDF
                    </Button>
                    <Button asChild className="bg-gradient-mint text-navy">
                      <Link to="/dashboard">View in Skills Passport</Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                    >
                      <Link to={`/browse?category=${course.serviceCategorySlug}`}>
                        Offer This Service & Earn
                      </Link>
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card className="border-dashed p-10 text-center">
                  <Award className="mx-auto h-10 w-10 text-muted-foreground" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-navy">
                    Certificate Locked Until Competence Is Demonstrated
                  </h3>
                  <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                    To protect employer trust, certificates are only issued after you pass BOTH the Final Exam (&gt;=70%) and the Capstone Project Rubric.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {!enrollment.quizPassed && (
                      <Button variant="outline" onClick={() => setActiveTab("assessment")}>
                        Take Final Exam
                      </Button>
                    )}
                    {!enrollment.projectFeedback?.passed && (
                      <Button className="bg-gradient-mint text-navy" onClick={() => setActiveTab("project")}>
                        Submit Capstone Project
                      </Button>
                    )}
                  </div>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        )}

        <EcoCashDialog
          open={payOpen}
          onOpenChange={setPayOpen}
          amount={course.priceUsd}
          payeeId="platform-learn"
          purpose={`Course Track: ${course.title}`}
          counterpartyName="Gigs Learn & Earn"
          txType="course_payment"
          onSuccess={() => setUnlockedPremium(true)}
        />
      </div>
    </Layout>
  );
};

export default CourseDetail;
