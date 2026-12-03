export type SkillLevelNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface SkillLevelInfo {
  level: SkillLevelNumber;
  name: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  criteria: string;
}

export const SKILL_LEVELS: Record<SkillLevelNumber, SkillLevelInfo> = {
  1: {
    level: 1,
    name: "Beginner",
    shortLabel: "L1 · Beginner",
    description: "New to the skill with limited demonstrated experience.",
    badgeClass: "bg-muted text-muted-foreground border-border",
    criteria: "Initial skill enrollment or introductory profile entry",
  },
  2: {
    level: 2,
    name: "Developing",
    shortLabel: "L2 · Developing",
    description: "Understands fundamentals and has passed introductory assessments.",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    criteria: "Pass course assessment (>= 70%)",
  },
  3: {
    level: 3,
    name: "Intermediate",
    shortLabel: "L3 · Intermediate",
    description: "Demonstrated practical ability and completed relevant projects.",
    badgeClass: "bg-primary/15 text-primary border-primary/30",
    criteria: "Pass assessment + ECO AI verified practical project + certificate",
  },
  4: {
    level: 4,
    name: "Advanced",
    shortLabel: "L4 · Advanced",
    description: "Strong practical knowledge with portfolio samples or verified work experience.",
    badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    criteria: "Verified certificate + 2+ portfolio samples or completed jobs",
  },
  5: {
    level: 5,
    name: "Professional",
    shortLabel: "L5 · Professional",
    description: "Advanced proficiency, substantial experience, and consistently strong results.",
    badgeClass: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    criteria: "3+ completed jobs, >= 4.5 rating, portfolio & verified certificate",
  },
  6: {
    level: 6,
    name: "Expert",
    shortLabel: "L6 · Expert",
    description: "Exceptional demonstrated ability, verified experience, and track record.",
    badgeClass: "bg-gradient-mint text-navy border-primary/50 font-semibold",
    criteria: "5+ completed jobs, >= 4.8 rating, multiple verified certificates & rich portfolio",
  },
};

export interface CompetenceEvidence {
  assessmentPassed: boolean;
  projectPassed: boolean;
  hasCertificate: boolean;
  portfolioCount: number;
  completedJobs: number;
  avgRating: number;
}

/**
 * Competence-based skill progression: XP is NEVER used to grant advanced levels.
 */
export function computeSkillLevelFromEvidence(e: CompetenceEvidence): SkillLevelNumber {
  if (
    e.hasCertificate &&
    e.projectPassed &&
    e.completedJobs >= 5 &&
    e.avgRating >= 4.8 &&
    e.portfolioCount >= 4
  ) {
    return 6;
  }
  if (
    e.hasCertificate &&
    e.projectPassed &&
    e.completedJobs >= 3 &&
    e.avgRating >= 4.5 &&
    e.portfolioCount >= 2
  ) {
    return 5;
  }
  if (
    e.hasCertificate &&
    e.projectPassed &&
    (e.portfolioCount >= 2 || e.completedJobs >= 1)
  ) {
    return 4;
  }
  if (e.assessmentPassed && e.projectPassed) {
    return 3;
  }
  if (e.assessmentPassed) {
    return 2;
  }
  return 1;
}

export interface AchievementBadge {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
}

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: "fast-learner",
    name: "Fast Learner",
    description: "Completed first certified skill assessment with 80%+ score.",
    category: "Learning",
    icon: "Zap",
  },
  {
    id: "certified-designer",
    name: "Certified Designer",
    description: "Passed Graphic Design or UI/UX assessment & practical project.",
    category: "Digital",
    icon: "Palette",
  },
  {
    id: "top-developer",
    name: "Top Developer",
    description: "Demonstrated Level 4+ proficiency in Web or Software Development.",
    category: "Digital",
    icon: "Code2",
  },
  {
    id: "reliable-professional",
    name: "Reliable Professional",
    description: "Completed 3+ client jobs on time with verified employer feedback.",
    category: "Employment",
    icon: "ShieldCheck",
  },
  {
    id: "five-star-worker",
    name: "Five-Star Worker",
    description: "Maintained a 4.8+ rating across verified client reviews.",
    category: "Quality",
    icon: "Star",
  },
  {
    id: "rising-entrepreneur",
    name: "Rising Entrepreneur",
    description: "Certified in Business Skills and launched an active service listing.",
    category: "Business",
    icon: "TrendingUp",
  },
  {
    id: "expert-freelancer",
    name: "Expert Freelancer",
    description: "Reached Level 5+ overall proficiency with verified EcoCash earnings.",
    category: "Mastery",
    icon: "Award",
  },
];

export type CourseCategory = "digital" | "business" | "practical" | "professional";

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseLesson {
  id: string;
  moduleNumber: number;
  moduleTitle: string;
  lessonType: "Lecture" | "Reading" | "Lab" | "Case Study";
  title: string;
  durationMinutes: number;
  content: string;
  sections: Array<{ heading: string; body: string }>;
  keyTakeaways: string[];
  practicalExercise: string;
  templateOrChecklist: { title: string; items: string[] };
  checkQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface CourseDefinition {
  slug: string;
  title: string;
  skillName: string;
  category: CourseCategory;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedHours: number;
  xpReward: number;
  isPremium: boolean;
  priceUsd: number;
  isPowerTrack?: boolean;
  provider: string;
  instructor: { name: string; title: string };
  rating: number;
  enrolledCount: number;
  skillsGained: string[];
  prerequisites: string;
  careerOutcomes: string[];
  capstoneRubric: Array<{ criterion: string; weight: number; description: string }>;
  introduction: string;
  objectives: string[];
  lessons: CourseLesson[];
  assessmentQuestions: QuizQuestion[];
  practicalProjectPrompt: string;
  serviceCategorySlug: string;
}

export interface UserSkill {
  skillName: string;
  category: CourseCategory;
  level: SkillLevelNumber;
  assessmentScore?: number;
  projectVerified: boolean;
  certificateId?: string;
  lastUpdated: string;
}

export interface CertificateRecord {
  id: string;
  courseSlug: string;
  courseTitle: string;
  skillName: string;
  category: CourseCategory;
  score: number;
  issuedAt: string;
  holderName: string;
  verificationCode: string;
  aiSummary: string;
}

export interface CourseEnrollment {
  courseSlug: string;
  enrolledAt: string;
  completedLessonIds: string[];
  quizScore?: number;
  quizPassed: boolean;
  projectSubmission?: string;
  projectFeedback?: {
    score: number;
    passed: boolean;
    estimatedLevel: number;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
    summary: string;
  };
  certificateId?: string;
}

export interface WorkExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
}

export interface TalentCandidate {
  id: string;
  fullName: string;
  headline: string;
  city: string;
  country: string;
  bio: string;
  avatarUrl?: string;
  overallLevel: SkillLevelNumber;
  xp: number;
  streakDays: number;
  experienceYears: number;
  expectedRateUsd: number;
  availability: "Immediate" | "Part-time" | "Weekends" | "2 Weeks Notice";
  completedJobs: number;
  rating: number;
  reviewCount: number;
  portfolioCount: number;
  portfolioHighlights: Array<{
    title: string;
    category: string;
    description: string;
    imageUrl?: string;
  }>;
  certificatesCount: number;
  certificates: string[];
  skills: UserSkill[];
  badges: string[];
  workExperience: WorkExperienceItem[];
  phone?: string;
  verified: boolean;
}

export type EmploymentType =
  | "Full-time"
  | "Part-time"
  | "Temporary"
  | "Freelance Project"
  | "Short-term Gig";

export interface EmployerJob {
  id: string;
  employerId: string;
  companyName: string;
  title: string;
  employmentType: EmploymentType;
  category: string;
  description: string;
  requiredSkills: string[];
  minLevel: SkillLevelNumber;
  budgetUsd: number;
  budgetPeriod: "fixed" | "monthly" | "hourly";
  city: string;
  remoteAllowed: boolean;
  status: "open" | "in_progress" | "completed";
  createdAt: string;
  shortlistedCandidateIds: string[];
  invitedCandidateIds: string[];
  hiredCandidateId?: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  candidateId: string;
  candidateName: string;
  coverNote: string;
  proposedRateUsd: number;
  status: "applied" | "shortlisted" | "invited" | "hired" | "completed";
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  type: "earning" | "service_payment" | "freelancer_payout" | "course_payment" | "withdrawal";
  title: string;
  counterparty: string;
  amountUsd: number;
  currency: "USD" | "ZWG";
  status: "completed" | "pending" | "demonstration";
  method: "EcoCash" | "Platform Wallet";
  reference: string;
  phone?: string;
  createdAt: string;
}

export interface PlatformReport {
  id: string;
  targetType: "account" | "listing" | "job";
  targetName: string;
  reason: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
}

export async function callEcoAi<T = Record<string, unknown>>(
  endpoint: string,
  payload: Record<string, unknown>
): Promise<T> {
  const res = await fetch(`/api/ai/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data?.error || `ECO AI request failed (${res.status}). Check server configuration.`
    );
  }
  return data as T;
}
