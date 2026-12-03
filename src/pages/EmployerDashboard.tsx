import { useMemo, useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useEcosystem } from "@/lib/ecosystemStore";
import {
  callEcoAi,
  SKILL_LEVELS,
  type EmploymentType,
  type SkillLevelNumber,
  type TalentCandidate,
} from "@/lib/ecosystem";
import { CATEGORIES } from "@/lib/categories";
import { ZIM_CITIES } from "@/lib/cities";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import { EcoCashDialog } from "@/components/EcoCashDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DASHBOARD_WORKSPACE_PHOTO, getCandidateAvatar, getServicePhoto } from "@/lib/realPhotos";
import { waLink } from "@/lib/whatsapp";
import { toast } from "sonner";
import {
  Building2,
  Sparkles,
  Plus,
  Users,
  Briefcase,
  Star,
  Award,
  FolderGit2,
  MapPin,
  CheckCircle2,
  Loader2,
  Scale,
  MessageCircle,
  UserPlus,
  Bookmark,
  HelpCircle,
  Smartphone,
} from "lucide-react";

interface AiRankingItem {
  candidateId: string;
  matchScore: number;
  reason: string;
  matchedSkills: string[];
  missingSkills: string[];
}

const EMPLOYMENT_TYPES: EmploymentType[] = [
  "Full-time",
  "Part-time",
  "Temporary",
  "Freelance Project",
  "Short-term Gig",
];

const EmployerDashboard = () => {
  const { state, actions } = useEcosystem();
  const [selectedJobId, setSelectedJobId] = useState<string>(
    state.employerJobs[0]?.id ?? ""
  );
  const [postOpen, setPostOpen] = useState(false);

  // Job creation state
  const [jobTitle, setJobTitle] = useState("");
  const [jobType, setJobType] = useState<EmploymentType>("Freelance Project");
  const [jobCat, setJobCat] = useState("design");
  const [jobDesc, setJobDesc] = useState("");
  const [jobSkillsText, setJobSkillsText] = useState("");
  const [jobMinLevel, setJobMinLevel] = useState<string>("3");
  const [jobBudget, setJobBudget] = useState("150");
  const [jobCity, setJobCity] = useState("Harare");
  const [draftingAi, setDraftingAi] = useState(false);

  // AI Ranking state
  const [rankingLoading, setRankingLoading] = useState(false);
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);
  const [aiRankings, setAiRankings] = useState<AiRankingItem[]>([]);

  // Candidate Filters
  const [searchTalent, setSearchTalent] = useState("");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [filterCity, setFilterCity] = useState<string>("all");
  const [filterMinExp, setFilterMinExp] = useState<string>("0");
  const [filterMaxRate, setFilterMaxRate] = useState<string>("");
  const [filterAvail, setFilterAvail] = useState<string>("all");

  // Compare & Profile & Interview modals
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [inspectCandidate, setInspectCandidate] = useState<TalentCandidate | null>(null);
  const [interviewQuestions, setInterviewQuestions] = useState<
    Array<{ question: string; whatToLookFor: string }>
  >([]);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [interviewOpen, setInterviewOpen] = useState(false);

  // EcoCash payment modal
  const [payState, setPayState] = useState<{
    open: boolean;
    amount: number;
    candidate: TalentCandidate | null;
    jobTitle: string;
  }>({ open: false, amount: 0, candidate: null, jobTitle: "" });

  const allTalent = useMemo(
    () => [state.myPassport, ...state.candidates],
    [state.myPassport, state.candidates]
  );

  const selectedJob = state.employerJobs.find((j) => j.id === selectedJobId) ?? state.employerJobs[0];

  const draftWithAi = async () => {
    if (!jobTitle.trim()) return toast.error("Enter a job title first so ECO AI can draft it.");
    setDraftingAi(true);
    try {
      const data = await callEcoAi<{
        description: string;
        recommendedSkills: string[];
        suggestedBudgetUsd: number;
      }>("job-helper", {
        action: "job_description",
        title: jobTitle,
        employmentType: jobType,
        notes: jobDesc || `Hiring in ${jobCity}, Zimbabwe`,
      });
      setJobDesc(data.description);
      setJobSkillsText(data.recommendedSkills.join(", "));
      if (data.suggestedBudgetUsd) setJobBudget(String(data.suggestedBudgetUsd));
      toast.success("ECO AI drafted job description and recommended skills!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ECO AI drafting failed");
    } finally {
      setDraftingAi(false);
    }
  };

  const handlePostJob = (e: FormEvent) => {
    e.preventDefault();
    const skills = jobSkillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const created = actions.postEmployerJob({
      companyName: state.employerProfile.companyName,
      title: jobTitle.trim(),
      employmentType: jobType,
      category: jobCat,
      description: jobDesc.trim(),
      requiredSkills: skills,
      minLevel: Number(jobMinLevel) as SkillLevelNumber,
      budgetUsd: Number(jobBudget) || 100,
      budgetPeriod: jobType === "Full-time" || jobType === "Part-time" ? "monthly" : "fixed",
      city: jobCity,
      remoteAllowed: true,
    });
    setSelectedJobId(created.id);
    setPostOpen(false);
    setJobTitle("");
    setJobDesc("");
    setJobSkillsText("");
    toast.success("Job posted! Click 'Rank Candidates with ECO AI' to analyze matches.");
  };

  const runAiCandidateRanking = async () => {
    if (!selectedJob) return;
    setRankingLoading(true);
    try {
      const candidateSummaries = allTalent.map((c) => ({
        candidateId: c.id,
        fullName: c.fullName,
        city: c.city,
        overallLevel: c.overallLevel,
        experienceYears: c.experienceYears,
        portfolioCount: c.portfolioCount,
        certificatesCount: c.certificatesCount,
        rating: c.rating,
        completedJobs: c.completedJobs,
        skills: c.skills.map((s) => `${s.skillName} (L${s.level}, verified:${s.projectVerified})`),
        bio: c.bio,
      }));

      const data = await callEcoAi<{
        extractedSkills: string[];
        rankings: AiRankingItem[];
      }>("rank-candidates", {
        jobTitle: selectedJob.title,
        jobDescription: selectedJob.description,
        requiredSkills: selectedJob.requiredSkills,
        candidates: candidateSummaries,
      });

      setExtractedSkills(data.extractedSkills ?? []);
      setAiRankings(data.rankings ?? []);
      toast.success("ECO AI analyzed job requirements and ranked candidates!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Candidate ranking failed");
    } finally {
      setRankingLoading(false);
    }
  };

  const generateInterviewQuestions = async (candidate: TalentCandidate) => {
    setInterviewOpen(true);
    setInterviewLoading(true);
    setInterviewQuestions([]);
    try {
      const data = await callEcoAi<{
        questions: Array<{ question: string; whatToLookFor: string }>;
      }>("job-helper", {
        action: "interview_questions",
        title: selectedJob?.title || candidate.headline,
        employmentType: selectedJob?.employmentType || "Freelance",
        notes: selectedJob?.description || "",
        candidateSummary: `${candidate.fullName} — ${candidate.headline}, Skills: ${candidate.skills
          .map((s) => `${s.skillName} L${s.level}`)
          .join(", ")}`,
      });
      setInterviewQuestions(data.questions ?? []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate questions");
    } finally {
      setInterviewLoading(false);
    }
  };

  const filteredCandidates = useMemo(() => {
    const rankingMap = new Map(aiRankings.map((r) => [r.candidateId, r]));
    return allTalent
      .filter((c) => {
        if (filterLevel !== "all" && c.overallLevel < Number(filterLevel)) return false;
        if (filterCity !== "all" && c.city !== filterCity) return false;
        if (c.experienceYears < Number(filterMinExp || 0)) return false;
        if (filterMaxRate && c.expectedRateUsd > Number(filterMaxRate)) return false;
        if (filterAvail !== "all" && c.availability !== filterAvail) return false;
        if (searchTalent.trim()) {
          const q = searchTalent.toLowerCase();
          const matchText = [
            c.fullName,
            c.headline,
            c.city,
            ...c.skills.map((s) => s.skillName),
          ]
            .join(" ")
            .toLowerCase();
          if (!matchText.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ra = rankingMap.get(a.id)?.matchScore ?? -1;
        const rb = rankingMap.get(b.id)?.matchScore ?? -1;
        if (ra !== rb) return rb - ra;
        return b.overallLevel - a.overallLevel || b.rating - a.rating;
      });
  }, [
    allTalent,
    aiRankings,
    filterLevel,
    filterCity,
    filterMinExp,
    filterMaxRate,
    filterAvail,
    searchTalent,
  ]);

  const rankingMap = new Map(aiRankings.map((r) => [r.candidateId, r]));

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 3
          ? [...prev.slice(1), id]
          : [...prev, id]
    );
  };

  const saveBusinessProfile = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    actions.saveEmployerProfile({
      companyName: String(fd.get("companyName") ?? ""),
      industry: String(fd.get("industry") ?? ""),
      city: String(fd.get("city") ?? ""),
      website: String(fd.get("website") ?? ""),
      description: String(fd.get("description") ?? ""),
      verified: state.employerProfile.verified,
    });
    toast.success("Business profile saved!");
  };

  return (
    <Layout>
      <div className="container py-8 md:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              <Building2 className="h-3.5 w-3.5" /> Employer & Job Provider Workspace
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-navy">
              {state.employerProfile.companyName}
            </h1>
            <p className="text-sm text-muted-foreground">
              Post jobs, let ECO AI rank candidates by demonstrated skill match, compare portfolios, and hire directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {compareIds.length >= 2 && (
              <Button variant="outline" onClick={() => setCompareOpen(true)}>
                <Scale className="mr-1.5 h-4 w-4" /> Compare ({compareIds.length})
              </Button>
            )}
            <Button onClick={() => setPostOpen(true)} className="bg-gradient-mint text-navy">
              <Plus className="mr-1.5 h-4 w-4" /> Post Job / Gig
            </Button>
          </div>
        </div>

        <Tabs defaultValue="ranking">
          <TabsList className="flex h-auto flex-wrap justify-start gap-1.5 p-1.5">
            <TabsTrigger value="ranking">
              <Sparkles className="mr-1.5 h-4 w-4" /> ECO AI Candidate Ranking
            </TabsTrigger>
            <TabsTrigger value="jobs">
              <Briefcase className="mr-1.5 h-4 w-4" /> My Posted Jobs ({state.employerJobs.length})
            </TabsTrigger>
            <TabsTrigger value="profile">
              <Building2 className="mr-1.5 h-4 w-4" /> Business Profile
            </TabsTrigger>
          </TabsList>

          {/* AI CANDIDATE RANKING TAB */}
          <TabsContent value="ranking" className="mt-6 space-y-6">
            <Card className="border-primary/30 bg-gradient-hero p-5 text-white">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex-1 min-w-[240px]">
                  <Label className="text-xs uppercase tracking-wider text-primary-glow">
                    Select Job to Analyze & Rank Talent
                  </Label>
                  <Select value={selectedJob?.id} onValueChange={setSelectedJobId}>
                    <SelectTrigger className="mt-1.5 bg-background text-foreground">
                      <SelectValue placeholder="Choose a job" />
                    </SelectTrigger>
                    <SelectContent>
                      {state.employerJobs.map((j) => (
                        <SelectItem key={j.id} value={j.id}>
                          {j.title} ({j.employmentType})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedJob && (
                    <p className="mt-2 text-xs text-white/80 line-clamp-2">
                      {selectedJob.description}
                    </p>
                  )}
                </div>

                <Button
                  onClick={runAiCandidateRanking}
                  disabled={rankingLoading || !selectedJob}
                  size="lg"
                  className="bg-gradient-mint text-navy shadow-glow"
                >
                  {rankingLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing Candidates...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" /> Rank Candidates with ECO AI
                    </>
                  )}
                </Button>
              </div>

              {extractedSkills.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/15 pt-3">
                  <span className="text-xs text-white/70">ECO AI Extracted Skills:</span>
                  {extractedSkills.map((sk) => (
                    <Badge key={sk} className="bg-primary/20 text-primary-glow border border-primary/40">
                      {sk}
                    </Badge>
                  ))}
                </div>
              )}
              <p className="mt-3 text-[11px] text-white/65">
                Note: ECO AI assists with ranking and skill-gap analysis — employers retain full final hiring control and no applicant is automatically rejected.
              </p>
            </Card>

            {/* Talent Filters */}
            <Card className="p-4">
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-6">
                <Input
                  value={searchTalent}
                  onChange={(e) => setSearchTalent(e.target.value)}
                  placeholder="Search skill or name..."
                  className="md:col-span-2"
                />
                <Select value={filterLevel} onValueChange={setFilterLevel}>
                  <SelectTrigger><SelectValue placeholder="Min Skill Level" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Level</SelectItem>
                    {[2, 3, 4, 5, 6].map((lv) => (
                      <SelectItem key={lv} value={String(lv)}>
                        Level {lv}+ ({SKILL_LEVELS[lv as SkillLevelNumber].name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterCity} onValueChange={setFilterCity}>
                  <SelectTrigger><SelectValue placeholder="City" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cities</SelectItem>
                    {ZIM_CITIES.map((c) => (
                      <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min={0}
                  value={filterMinExp}
                  onChange={(e) => setFilterMinExp(e.target.value)}
                  placeholder="Min years exp"
                />
                <Select value={filterAvail} onValueChange={setFilterAvail}>
                  <SelectTrigger><SelectValue placeholder="Availability" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Availability</SelectItem>
                    <SelectItem value="Immediate">Immediate</SelectItem>
                    <SelectItem value="Part-time">Part-time</SelectItem>
                    <SelectItem value="Weekends">Weekends</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>Showing {filteredCandidates.length} candidate{filteredCandidates.length === 1 ? "" : "s"}</span>
                <div className="flex items-center gap-2">
                  <span>Max Rate ($/hr or gig):</span>
                  <Input
                    type="number"
                    min={0}
                    value={filterMaxRate}
                    onChange={(e) => setFilterMaxRate(e.target.value)}
                    placeholder="Any"
                    className="h-7 w-24 text-xs"
                  />
                </div>
              </div>
            </Card>

            {/* Ranked Candidates List */}
            <div className="grid gap-4">
              {filteredCandidates.map((cand, index) => {
                const aiRank = rankingMap.get(cand.id);
                const isShortlisted = selectedJob?.shortlistedCandidateIds.includes(cand.id);
                const isInvited = selectedJob?.invitedCandidateIds.includes(cand.id);
                const isHired = selectedJob?.hiredCandidateId === cand.id;
                const isCompared = compareIds.includes(cand.id);
                const wa = waLink(
                  cand.phone,
                  `Hi ${cand.fullName}, ${state.employerProfile.companyName} saw your Skills Passport on Gigs and would like to discuss "${selectedJob?.title ?? "an opportunity"}".`
                );

                return (
                  <Card
                    key={cand.id}
                    className={`p-5 transition-smooth ${
                      isHired
                        ? "border-emerald-500 bg-emerald-500/5"
                        : aiRank
                          ? "border-primary/40"
                          : "border-border/60"
                    }`}
                  >
                    <div className="grid gap-5 lg:grid-cols-[1fr_220px]">
                      <div className="min-w-0">
                        <div className="flex items-start gap-3">
                          <Avatar className="h-14 w-14 shrink-0 border border-border/60">
                            <AvatarImage
                              src={cand.avatarUrl || getCandidateAvatar(cand.id)}
                              alt={cand.fullName}
                              className="object-cover object-top"
                            />
                            <AvatarFallback className="bg-gradient-mint font-bold text-navy">
                              {cand.fullName.slice(0, 1).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {aiRank && (
                                <span className="inline-flex items-center rounded-md bg-gradient-mint px-2.5 py-0.5 text-xs font-bold text-navy tabular-nums">
                                  #{index + 1} · {aiRank.matchScore}% Match
                                </span>
                              )}
                              <h3 className="font-display text-xl font-bold text-navy">
                                {cand.fullName}
                              </h3>
                              <SkillLevelBadge level={cand.overallLevel} showFull />
                          {isHired && (
                            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                              Hired
                            </span>
                          )}
                          {isShortlisted && !isHired && (
                            <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                              Shortlisted
                            </span>
                          )}
                              {isInvited && (
                                <span className="text-xs font-medium text-muted-foreground">
                                  Invited
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">{cand.headline}</p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground tabular-nums">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0" /> {cand.city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Briefcase className="h-3.5 w-3.5 shrink-0" /> {cand.experienceYears} yr{cand.experienceYears === 1 ? "" : "s"} exp
                          </span>
                          <span className="flex items-center gap-1">
                            <FolderGit2 className="h-3.5 w-3.5 shrink-0" /> {cand.portfolioCount} projects
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 shrink-0 fill-primary text-primary" /> {cand.rating.toFixed(1)}/5 ({cand.completedJobs})
                          </span>
                          <span className="flex items-center gap-1">
                            <Award className="h-3.5 w-3.5 shrink-0 text-amber-500" /> {cand.certificatesCount} certs
                          </span>
                          <span className="font-semibold text-forest">
                            ${cand.expectedRateUsd} · {cand.availability}
                          </span>
                        </div>

                        {/* Individual Skill Tags */}
                        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          {cand.skills.map((s) => (
                            <span
                              key={s.skillName}
                              className="rounded border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground"
                            >
                              {s.skillName} · L{s.level}
                            </span>
                          ))}
                        </div>

                        {aiRank && (
                          <div className="mt-3 rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs space-y-1.5">
                            <p className="font-semibold text-primary flex items-center gap-1">
                              <Sparkles className="h-3.5 w-3.5 shrink-0" /> Why ECO AI recommends {cand.fullName}:
                            </p>
                            <p className="text-foreground/90">{aiRank.reason}</p>
                            {aiRank.missingSkills.length > 0 && (
                              <p className="text-amber-600 dark:text-amber-300">
                                <strong>Skills to develop:</strong> {aiRank.missingSkills.join(", ")}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Employer Actions */}
                      <div className="flex flex-col gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="justify-start"
                          onClick={() => setInspectCandidate(cand)}
                        >
                          View Passport & Portfolio
                        </Button>
                        <Button
                          size="sm"
                          variant={isCompared ? "default" : "outline"}
                          className="justify-start"
                          onClick={() => toggleCompare(cand.id)}
                        >
                          <Scale className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                          {isCompared ? "Selected to Compare" : "Compare"}
                        </Button>
                        {selectedJob && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="justify-start"
                              onClick={() => {
                                actions.toggleShortlist(selectedJob.id, cand.id);
                                toast.success(isShortlisted ? "Removed from shortlist" : "Candidate shortlisted!");
                              }}
                            >
                              <Bookmark className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                              {isShortlisted ? "Shortlisted" : "Shortlist"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="justify-start"
                              onClick={() => {
                                actions.inviteCandidate(selectedJob.id, cand.id);
                                toast.success(`Invitation sent to ${cand.fullName}`);
                              }}
                            >
                              <UserPlus className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                              {isInvited ? "Invited" : "Invite to Apply"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="justify-start"
                              onClick={() => generateInterviewQuestions(cand)}
                            >
                              <HelpCircle className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                              AI Interview Questions
                            </Button>
                            <Button
                              size="sm"
                              className="justify-start bg-gradient-mint text-navy"
                              onClick={() => {
                                actions.hireCandidate(selectedJob.id, cand.id);
                                toast.success(`${cand.fullName} hired for ${selectedJob.title}!`);
                              }}
                            >
                              <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                              {isHired ? "Hired" : "Hire Directly"}
                            </Button>
                          </>
                        )}
                        {wa && (
                          <a
                            href={wa}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-center gap-1.5 rounded-md bg-[#25D366] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
                          >
                            <MessageCircle className="h-3.5 w-3.5 shrink-0" /> Contact WhatsApp
                          </a>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* MY POSTED JOBS */}
          <TabsContent value="jobs" className="mt-6 space-y-4">
            {state.employerJobs.map((j) => {
              const hiredCand = allTalent.find((c) => c.id === j.hiredCandidateId);
              return (
                <Card key={j.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="bg-primary text-navy">{j.employmentType}</Badge>
                        <Badge variant="outline">{j.city}</Badge>
                        <Badge variant={j.status === "completed" ? "default" : "secondary"}>
                          {j.status.replace("_", " ")}
                        </Badge>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-bold text-navy">{j.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{j.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {j.requiredSkills.map((sk) => (
                          <Badge key={sk} variant="outline" className="text-xs">
                            {sk}
                          </Badge>
                        ))}
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">
                        Shortlisted: {j.shortlistedCandidateIds.length} · Invited: {j.invitedCandidateIds.length}
                        {hiredCand ? ` · Hired: ${hiredCand.fullName}` : ""}
                      </p>
                    </div>
                    <div className="text-right space-y-2">
                      <p className="font-display text-2xl font-bold text-forest">
                        ${j.budgetUsd}
                        <span className="text-xs font-normal text-muted-foreground">
                          /{j.budgetPeriod}
                        </span>
                      </p>
                      {hiredCand && j.status !== "completed" && (
                        <Button
                          size="sm"
                          onClick={() => {
                            actions.completeEmployerJob(j.id);
                            toast.success("Job marked as completed!");
                          }}
                          className="block w-full bg-gradient-mint text-navy"
                        >
                          Mark Completed
                        </Button>
                      )}
                      {hiredCand && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full"
                          onClick={() =>
                            setPayState({
                              open: true,
                              amount: j.budgetUsd,
                              candidate: hiredCand,
                              jobTitle: j.title,
                            })
                          }
                        >
                          <Smartphone className="mr-1.5 h-3.5 w-3.5" /> Pay via EcoCash
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </TabsContent>

          {/* BUSINESS PROFILE */}
          <TabsContent value="profile" className="mt-6">
            <Card className="overflow-hidden">
              <div className="h-44 w-full overflow-hidden bg-muted">
                <img
                  src={DASHBOARD_WORKSPACE_PHOTO}
                  alt="Modern employer office workspace"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-navy">Business Profile</h2>
                  {state.employerProfile.verified && (
                    <Badge className="bg-primary/20 text-primary">Verified Employer</Badge>
                  )}
                </div>
              <form onSubmit={saveBusinessProfile} className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label>Company / Organization Name</Label>
                  <Input name="companyName" defaultValue={state.employerProfile.companyName} required />
                </div>
                <div>
                  <Label>Industry</Label>
                  <Input name="industry" defaultValue={state.employerProfile.industry} required />
                </div>
                <div>
                  <Label>City</Label>
                  <Input name="city" defaultValue={state.employerProfile.city} required />
                </div>
                <div>
                  <Label>Website</Label>
                  <Input name="website" defaultValue={state.employerProfile.website} />
                </div>
                <div className="md:col-span-2">
                  <Label>About Your Organization</Label>
                  <Textarea name="description" rows={4} defaultValue={state.employerProfile.description} />
                </div>
                <div className="md:col-span-2">
                  <Button type="submit" className="bg-gradient-mint text-navy">
                    Save Business Profile
                  </Button>
                </div>
              </form>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Post Job Dialog */}
        <Dialog open={postOpen} onOpenChange={setPostOpen}>
          <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Post a Job, Freelance Project, or Gig</DialogTitle>
            </DialogHeader>
            <form onSubmit={handlePostJob} className="space-y-3">
              <div>
                <Label>Job Title</Label>
                <Input
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Graphic Designer for Branding & Social Media"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Employment Type</Label>
                  <Select value={jobType} onValueChange={(v) => setJobType(v as EmploymentType)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {EMPLOYMENT_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Category</Label>
                  <Select value={jobCat} onValueChange={setJobCat}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label>Description & Deliverables</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={draftWithAi}
                  disabled={draftingAi}
                >
                  {draftingAi ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="mr-1.5 h-3.5 w-3.5 text-primary" />
                  )}
                  Draft & Recommend Skills with ECO AI
                </Button>
              </div>
              <Textarea
                rows={4}
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                placeholder="Describe responsibilities, tools, and expected outcomes..."
                required
              />

              <div>
                <Label>Required Skills (comma-separated)</Label>
                <Input
                  value={jobSkillsText}
                  onChange={(e) => setJobSkillsText(e.target.value)}
                  placeholder="Adobe Photoshop, Branding, Logo Creation, Social Media Design"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label>Min Skill Level</Label>
                  <Select value={jobMinLevel} onValueChange={setJobMinLevel}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6].map((lv) => (
                        <SelectItem key={lv} value={String(lv)}>
                          L{lv} {SKILL_LEVELS[lv as SkillLevelNumber].name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Budget (USD)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={jobBudget}
                    onChange={(e) => setJobBudget(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label>City</Label>
                  <Select value={jobCity} onValueChange={setJobCity}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ZIM_CITIES.map((c) => (
                        <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" className="w-full bg-gradient-mint text-navy">
                Publish Job
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Inspect Candidate Digital Passport */}
        <Dialog open={!!inspectCandidate} onOpenChange={(o) => !o && setInspectCandidate(null)}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            {inspectCandidate && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex flex-wrap items-center gap-3">
                    <Avatar className="h-12 w-12 shrink-0 border border-border/60">
                      <AvatarImage
                        src={inspectCandidate.avatarUrl || getCandidateAvatar(inspectCandidate.id)}
                        alt={inspectCandidate.fullName}
                        className="object-cover object-top"
                      />
                      <AvatarFallback className="bg-gradient-mint font-bold text-navy">
                        {inspectCandidate.fullName.slice(0, 1).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span>{inspectCandidate.fullName}</span>
                    <SkillLevelBadge level={inspectCandidate.overallLevel} showFull />
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 text-sm">
                  <p className="text-muted-foreground">{inspectCandidate.headline}</p>
                  <p>{inspectCandidate.bio}</p>

                  <div>
                    <h4 className="font-display font-semibold text-navy mb-2">Verified Skills & Levels</h4>
                    <div className="flex flex-wrap gap-2">
                      {inspectCandidate.skills.map((s) => (
                        <Badge key={s.skillName} variant="outline">
                          {s.skillName} · Level {s.level} ({SKILL_LEVELS[s.level].name})
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-display font-semibold text-navy mb-2">
                      Certificates ({inspectCandidate.certificatesCount})
                    </h4>
                    <ul className="list-disc pl-5 text-xs space-y-1 text-muted-foreground">
                      {inspectCandidate.certificates.length ? (
                        inspectCandidate.certificates.map((c) => <li key={c}>{c}</li>)
                      ) : (
                        <li>No certificates listed yet</li>
                      )}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-display font-semibold text-navy mb-2">
                      Portfolio Highlights ({inspectCandidate.portfolioCount} total projects)
                    </h4>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {inspectCandidate.portfolioHighlights.map((p) => (
                        <Card key={p.title} className="overflow-hidden">
                          <div className="h-28 w-full overflow-hidden bg-muted">
                            <img
                              src={getServicePhoto(p.category, p.imageUrl)}
                              alt={p.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="p-3">
                            <p className="font-semibold text-navy text-xs">{p.title}</p>
                            <p className="text-[11px] text-primary">{p.category}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Compare Candidates */}
        <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Side-by-Side Candidate Comparison</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 md:grid-cols-3">
              {compareIds
                .map((id) => allTalent.find((c) => c.id === id))
                .filter(Boolean)
                .map((c) => {
                  const cand = c!;
                  const ai = rankingMap.get(cand.id);
                  return (
                    <Card key={cand.id} className="p-4 space-y-2 text-xs">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-10 w-10 shrink-0 border border-border/60">
                          <AvatarImage
                            src={cand.avatarUrl || getCandidateAvatar(cand.id)}
                            alt={cand.fullName}
                            className="object-cover object-top"
                          />
                          <AvatarFallback className="bg-gradient-mint font-bold text-navy">
                            {cand.fullName.slice(0, 1).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <p className="font-display text-base font-bold text-navy">{cand.fullName}</p>
                      </div>
                      <SkillLevelBadge level={cand.overallLevel} showFull />
                      {ai && (
                        <Badge className="bg-primary/20 text-primary block w-fit">
                          AI Match: {ai.matchScore}%
                        </Badge>
                      )}
                      <p>Experience: <strong>{cand.experienceYears} yrs</strong></p>
                      <p>Portfolio: <strong>{cand.portfolioCount} projects</strong></p>
                      <p>Certificates: <strong>{cand.certificatesCount}</strong></p>
                      <p>Rating: <strong>{cand.rating}/5</strong> ({cand.completedJobs} jobs)</p>
                      <p>Rate: <strong>${cand.expectedRateUsd}</strong> · {cand.availability}</p>
                    </Card>
                  );
                })}
            </div>
          </DialogContent>
        </Dialog>

        {/* Interview Questions */}
        <Dialog open={interviewOpen} onOpenChange={setInterviewOpen}>
          <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" /> ECO AI Interview Questions
              </DialogTitle>
            </DialogHeader>
            {interviewLoading ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-primary" />
                Generating role-specific questions...
              </div>
            ) : (
              <div className="space-y-3">
                {interviewQuestions.map((q, idx) => (
                  <Card key={idx} className="p-4">
                    <p className="font-semibold text-sm text-navy">
                      {idx + 1}. {q.question}
                    </p>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      <strong>What to look for:</strong> {q.whatToLookFor}
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {payState.candidate && (
          <EcoCashDialog
            open={payState.open}
            onOpenChange={(o) => setPayState((p) => ({ ...p, open: o }))}
            amount={payState.amount}
            payeeId={payState.candidate.id}
            purpose={`Job Payout: ${payState.jobTitle}`}
            counterpartyName={payState.candidate.fullName}
            txType="freelancer_payout"
          />
        )}
      </div>
    </Layout>
  );
};

export default EmployerDashboard;
