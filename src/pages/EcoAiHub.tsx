import { useState, FormEvent } from "react";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { callEcoAi, SKILL_LEVELS, type SkillLevelNumber } from "@/lib/ecosystem";
import { COURSES } from "@/lib/coursesData";
import { useEcosystem } from "@/lib/ecosystemStore";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import { toast } from "sonner";
import {
  Sparkles,
  GraduationCap,
  ClipboardCheck,
  Compass,
  FileText,
  MessageSquare,
  Loader2,
} from "lucide-react";

const EcoAiHub = () => {
  const { state } = useEcosystem();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"tutor" | "career" | "cv" | "interview" | "assess">("career");

  // Skills Assessor state
  const [assessSkill, setAssessSkill] = useState(COURSES[0].skillName);
  const [assessWork, setAssessWork] = useState("");
  const [assessResult, setAssessResult] = useState<{
    score: number;
    passed: boolean;
    estimatedLevel: number;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
    summary: string;
  } | null>(null);

  const runCoach = async (
    mode: "tutor" | "career" | "cv" | "interview",
    customPrompt?: string
  ) => {
    const q = (customPrompt ?? prompt).trim();
    if (!q) return toast.error("Enter your request for ECO AI.");
    setLoading(true);
    setReply(null);
    try {
      const data = await callEcoAi<{ reply: string }>("coach", {
        mode,
        prompt: q,
        userProfile: {
          fullName: state.myPassport.fullName,
          headline: state.myPassport.headline,
          city: state.myPassport.city,
          overallLevel: state.myPassport.overallLevel,
          skills: state.myPassport.skills,
          certificates: state.certificates.map((c) => c.courseTitle),
          workExperience: state.myPassport.workExperience,
        },
      });
      setReply(data.reply);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ECO AI failed");
    } finally {
      setLoading(false);
    }
  };

  const runPortfolioAssessment = async (e: FormEvent) => {
    e.preventDefault();
    if (assessWork.trim().length < 20) {
      return toast.error("Describe your work sample or portfolio project (at least 20 characters).");
    }
    setLoading(true);
    setAssessResult(null);
    try {
      const existingSkill = state.myPassport.skills.find(
        (s) => s.skillName.toLowerCase() === assessSkill.toLowerCase()
      );
      const data = await callEcoAi<typeof assessResult>("evaluate-assessment", {
        skillName: assessSkill,
        courseTitle: assessSkill,
        projectPrompt: `Portfolio & competence evaluation for ${assessSkill}.`,
        submissionText: assessWork.trim(),
        portfolioSamples: state.myPassport.portfolioHighlights,
        currentLevel: existingSkill?.level ?? 1,
      });
      setAssessResult(data);
      toast.success("ECO AI completed your skills evaluation!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Evaluation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <section className="bg-gradient-hero py-10 text-white">
        <div className="container">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-xs font-medium text-primary-glow">
            <Sparkles className="h-3.5 w-3.5" /> ECO AI Career & Skills Intelligence
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold md:text-5xl">
            Your Personal AI Coach, Evaluator & Career Advisor
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/75 md:text-base">
            From personalized lessons and portfolio assessments to Zimbabwean market career planning, CVs, and interview prep.
          </p>
        </div>
      </section>

      <div className="container py-8">
        <Tabs
          value={activeTab}
          onValueChange={(v) => {
            setActiveTab(v as "career" | "assess" | "tutor" | "cv" | "interview");
            setReply(null);
          }}
        >
          <TabsList className="flex h-auto flex-wrap justify-start gap-1.5 p-1.5">
            <TabsTrigger value="career"><Compass className="mr-1.5 h-4 w-4" /> Career Advisor</TabsTrigger>
            <TabsTrigger value="assess"><ClipboardCheck className="mr-1.5 h-4 w-4" /> Skills & Portfolio Evaluator</TabsTrigger>
            <TabsTrigger value="tutor"><GraduationCap className="mr-1.5 h-4 w-4" /> Learning Tutor</TabsTrigger>
            <TabsTrigger value="cv"><FileText className="mr-1.5 h-4 w-4" /> CV & Application Writer</TabsTrigger>
            <TabsTrigger value="interview"><MessageSquare className="mr-1.5 h-4 w-4" /> Interview Coach</TabsTrigger>
          </TabsList>

          {activeTab !== "assess" ? (
            <div className="mt-6 grid gap-6 lg:grid-cols-3">
              <Card className="p-6 lg:col-span-2 space-y-4">
                <h2 className="font-display text-xl font-bold text-navy capitalize">
                  ECO AI {activeTab === "cv" ? "CV & Application Writer" : `${activeTab} Mode`}
                </h2>
                <Textarea
                  rows={5}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={
                    activeTab === "career"
                      ? "Tell ECO AI your interests, current city, and income goals..."
                      : activeTab === "cv"
                        ? "Paste a job you want to apply for, or ask ECO AI to draft your skills-first CV..."
                        : activeTab === "interview"
                          ? "Enter the role you are interviewing for (e.g. Junior Web Developer or Plumber)..."
                          : "Ask ECO AI to teach any concept, give practical examples, or test you..."
                  }
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    disabled={loading}
                    onClick={() => runCoach(activeTab)}
                    className="bg-gradient-mint text-navy"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Thinking...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" /> Ask ECO AI
                      </>
                    )}
                  </Button>
                </div>

                {reply && (
                  <Card className="border-primary/30 bg-primary/5 p-5 whitespace-pre-wrap text-sm leading-relaxed">
                    {reply}
                  </Card>
                )}
              </Card>

              <Card className="p-5 space-y-3 h-fit">
                <h3 className="font-display font-semibold text-navy">Quick Prompts</h3>
                {[
                  {
                    mode: "career" as const,
                    text: "What are the top 5 most demanded freelance & employment skills in Zimbabwe right now and how can I price them?",
                  },
                  {
                    mode: "cv" as const,
                    text: "Write a clean, skills-first professional CV summary and WhatsApp pitch based on my current Skills Passport.",
                  },
                  {
                    mode: "interview" as const,
                    text: "Ask me 3 tough practical interview questions for my top skill and tell me how to answer them strongly.",
                  },
                  {
                    mode: "tutor" as const,
                    text: "Give me a 7-day practical learning plan with daily exercises to reach Level 3 Intermediate.",
                  },
                ].map((item) => (
                  <button
                    key={item.text}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.mode);
                      setPrompt(item.text);
                      runCoach(item.mode, item.text);
                    }}
                    className="w-full rounded-lg border border-border/60 bg-muted/30 p-3 text-left text-xs text-muted-foreground transition hover:border-primary hover:text-foreground"
                  >
                    {item.text}
                  </button>
                ))}
              </Card>
            </div>
          ) : (
            <TabsContent value="assess" className="mt-6">
              <Card className="p-6 space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-navy">
                    ECO AI Skills & Portfolio Evaluator
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Submit a description of a real project, portfolio work, or technical approach to get an objective proficiency estimate (Levels 1–6) and improvement plan.
                  </p>
                </div>

                <form onSubmit={runPortfolioAssessment} className="space-y-4">
                  <div className="max-w-xs">
                    <Label>Skill to Evaluate</Label>
                    <Select value={assessSkill} onValueChange={setAssessSkill}>
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {COURSES.map((c) => (
                          <SelectItem key={c.slug} value={c.skillName}>{c.skillName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Work Sample / Portfolio Description</Label>
                    <Textarea
                      rows={6}
                      value={assessWork}
                      onChange={(e) => setAssessWork(e.target.value)}
                      placeholder="Explain the problem you solved, tools/materials used, process, and measurable outcome for the client..."
                    />
                  </div>
                  <Button type="submit" disabled={loading} className="bg-gradient-mint text-navy">
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Evaluating Work Sample...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" /> Evaluate My Competence
                      </>
                    )}
                  </Button>
                </form>

                {assessResult && (
                  <Card className="border-primary/40 bg-muted/40 p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge className="bg-primary/20 text-primary">
                        Competence Score: {assessResult.score}/100
                      </Badge>
                      <SkillLevelBadge
                        level={Math.min(6, Math.max(1, assessResult.estimatedLevel)) as SkillLevelNumber}
                        showFull
                      />
                    </div>
                    <p className="text-sm">{assessResult.summary}</p>
                    <div className="grid gap-4 md:grid-cols-3 text-xs">
                      <div>
                        <p className="font-bold uppercase text-emerald-400">Strengths</p>
                        <ul className="mt-1 list-disc pl-4 space-y-1 text-muted-foreground">
                          {assessResult.strengths.map((s) => <li key={s}>{s}</li>)}
                        </ul>
                      </div>
                      <div>
                        <p className="font-bold uppercase text-amber-400">Weaknesses</p>
                        <ul className="mt-1 list-disc pl-4 space-y-1 text-muted-foreground">
                          {assessResult.weaknesses.map((w) => <li key={w}>{w}</li>)}
                        </ul>
                      </div>
                      <div>
                        <p className="font-bold uppercase text-primary">Recommendations</p>
                        <ul className="mt-1 list-disc pl-4 space-y-1 text-muted-foreground">
                          {assessResult.recommendations.map((r) => <li key={r}>{r}</li>)}
                        </ul>
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Estimated Level: {SKILL_LEVELS[Math.min(6, Math.max(1, assessResult.estimatedLevel)) as SkillLevelNumber].description}
                    </p>
                  </Card>
                )}
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </Layout>
  );
};

export default EcoAiHub;
