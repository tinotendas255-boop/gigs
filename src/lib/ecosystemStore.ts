import { useEffect, useState } from "react";
import {
  computeSkillLevelFromEvidence,
  type CertificateRecord,
  type CourseEnrollment,
  type EmployerJob,
  type JobApplication,
  type PlatformReport,
  type SkillLevelNumber,
  type TalentCandidate,
  type UserSkill,
  type WalletTransaction,
  type WorkExperienceItem,
} from "./ecosystem";
import { getCourseBySlug } from "./coursesData";
import { AVATAR_PHOTOS, getCandidateAvatar, getServicePhoto } from "./realPhotos";

export interface EmployerProfile {
  companyName: string;
  industry: string;
  city: string;
  website: string;
  description: string;
  verified: boolean;
}

export interface SampleService {
  id: string;
  title: string;
  description: string;
  price: number;
  priceLabel?: string;
  category: string;
  worker_type: "skilled" | "unskilled";
  city: string;
  location: string;
  deliveryDays: number;
  seller_id: string;
  sellerName: string;
  sellerLevel: SkillLevelNumber;
  rating: number;
  reviewsCount: number;
  image_url: string | null;
}

export interface EcosystemState {
  activeRole: "seeker" | "employer";
  myPassport: TalentCandidate;
  enrollments: Record<string, CourseEnrollment>;
  certificates: CertificateRecord[];
  candidates: TalentCandidate[];
  employerProfile: EmployerProfile;
  employerJobs: EmployerJob[];
  applications: JobApplication[];
  marketplaceServices: SampleService[];
  walletTransactions: WalletTransaction[];
  reports: PlatformReport[];
  customCategories: Array<{ name: string; group: string }>;
  weeklyChallenge: {
    title: string;
    description: string;
    xpBonus: number;
    targetLessons: number;
    completedLessons: number;
  };
}

const STORAGE_KEY = "zimhustle_eco_v1";

const SEED_CANDIDATES: TalentCandidate[] = [
  {
    id: "cand-tariro",
    fullName: "Tariro Moyo",
    headline: "Senior Brand & Graphic Designer · Adobe Photoshop & Social Kits",
    city: "Harare",
    country: "Zimbabwe",
    bio: "Brand identity specialist helping Zimbabwean startups, fintechs, and SMEs stand out with memorable logos, packaging, and social media campaigns.",
    avatarUrl: AVATAR_PHOTOS.tariro,
    overallLevel: 4,
    xp: 2840,
    streakDays: 14,
    experienceYears: 3,
    expectedRateUsd: 25,
    availability: "Immediate",
    completedJobs: 18,
    rating: 4.9,
    reviewCount: 16,
    portfolioCount: 12,
    portfolioHighlights: [
      { title: "Kubatana Solar Rebrand", category: "Graphic Design", description: "Complete logo suite, vehicle wrap, and WhatsApp ad templates.", imageUrl: getServicePhoto("design") },
      { title: "ZimFresh Grocer Packaging", category: "Graphic Design", description: "Print-ready product labels and retail signage.", imageUrl: getServicePhoto("writing") },
    ],
    certificatesCount: 3,
    certificates: ["Graphic Design & Brand Identity Studio", "UI/UX Design & Mobile App Prototyping", "Digital Marketing & Performance Ads"],
    skills: [
      { skillName: "Graphic Design", category: "digital", level: 4, assessmentScore: 95, projectVerified: true, lastUpdated: "2026-11-12" },
      { skillName: "Adobe Photoshop", category: "digital", level: 4, assessmentScore: 92, projectVerified: true, lastUpdated: "2026-11-10" },
      { skillName: "Branding & Logo Creation", category: "digital", level: 5, assessmentScore: 96, projectVerified: true, lastUpdated: "2026-11-15" },
      { skillName: "Social Media Design", category: "digital", level: 4, assessmentScore: 90, projectVerified: true, lastUpdated: "2026-11-08" },
    ],
    badges: ["Certified Designer", "Five-Star Worker", "Reliable Professional", "Fast Learner"],
    workExperience: [
      { id: "exp-1", role: "Lead Visual Designer", company: "Savanna Creative Studio", period: "2023 – Present", description: "Delivered 40+ SME brand kits and social campaigns across Harare and Lusaka." },
    ],
    phone: "0772411890",
    verified: true,
  },
  {
    id: "cand-rumbidzai",
    fullName: "Rumbidzai Ndlovu",
    headline: "Professional Brand Strategist & Graphic Designer",
    city: "Bulawayo",
    country: "Zimbabwe",
    bio: "Four years crafting cohesive visual identities, pitch decks, and print/digital campaigns for NGOs, retail chains, and tech teams.",
    avatarUrl: AVATAR_PHOTOS.rumbidzai,
    overallLevel: 5,
    xp: 3920,
    streakDays: 21,
    experienceYears: 4,
    expectedRateUsd: 35,
    availability: "Immediate",
    completedJobs: 29,
    rating: 4.8,
    reviewCount: 25,
    portfolioCount: 15,
    portfolioHighlights: [
      { title: "Matobo Eco-Lodge Identity", category: "Graphic Design", description: "Logo, booking brochure, and Instagram launch assets." },
      { title: "Bulawayo Tech Summit Visuals", category: "UI/UX Design", description: "Stage banners, passes, and social media kit." },
    ],
    certificatesCount: 4,
    certificates: ["Graphic Design & Brand Identity Studio", "UI/UX Design & Mobile App Prototyping", "Business Writing, Proposals & Tenders", "Social Media Management"],
    skills: [
      { skillName: "Graphic Design", category: "digital", level: 5, assessmentScore: 94, projectVerified: true, lastUpdated: "2026-11-18" },
      { skillName: "Branding & Logo Creation", category: "digital", level: 5, assessmentScore: 93, projectVerified: true, lastUpdated: "2026-11-18" },
      { skillName: "Adobe Photoshop", category: "digital", level: 5, assessmentScore: 91, projectVerified: true, lastUpdated: "2026-11-01" },
      { skillName: "Social Media Design", category: "digital", level: 4, assessmentScore: 89, projectVerified: true, lastUpdated: "2026-10-29" },
    ],
    badges: ["Certified Designer", "Expert Freelancer", "Five-Star Worker", "Reliable Professional"],
    workExperience: [
      { id: "exp-2", role: "Brand Designer", company: "Mzilikazi Media Group", period: "2022 – Present", description: "Managed visual identity and digital campaigns for 20+ regional brands." },
    ],
    phone: "0783220145",
    verified: true,
  },
  {
    id: "cand-tendai",
    fullName: "Tendai Chikwanda",
    headline: "Graphic Designer & Social Media Content Creator",
    city: "Harare",
    country: "Zimbabwe",
    bio: "Fast, detail-oriented designer focusing on eye-catching flyers, logos, and Instagram/TikTok carousels for growing small businesses.",
    avatarUrl: AVATAR_PHOTOS.kudzai,
    overallLevel: 3,
    xp: 1620,
    streakDays: 9,
    experienceYears: 1,
    expectedRateUsd: 15,
    availability: "Immediate",
    completedJobs: 9,
    rating: 4.7,
    reviewCount: 8,
    portfolioCount: 7,
    portfolioHighlights: [
      { title: "Avondale Cafe Menu & Flyers", category: "Graphic Design", description: "Print menu and daily WhatsApp status specials.", imageUrl: getServicePhoto("design") },
    ],
    certificatesCount: 2,
    certificates: ["Graphic Design & Brand Identity Studio", "Social Media Management"],
    skills: [
      { skillName: "Graphic Design", category: "digital", level: 3, assessmentScore: 86, projectVerified: true, lastUpdated: "2026-11-20" },
      { skillName: "Social Media Design", category: "digital", level: 3, assessmentScore: 88, projectVerified: true, lastUpdated: "2026-11-20" },
      { skillName: "Logo Creation", category: "digital", level: 3, assessmentScore: 84, projectVerified: true, lastUpdated: "2026-11-19" },
    ],
    badges: ["Certified Designer", "Fast Learner"],
    workExperience: [
      { id: "exp-3", role: "Freelance Designer", company: "Independent", period: "2025 – Present", description: "Designed weekly promo graphics for Harare boutiques and restaurants." },
    ],
    phone: "0775889123",
    verified: true,
  },
  {
    id: "cand-kudzai",
    fullName: "Kudzai Makoni",
    headline: "Full-Stack Web & Software Developer · React, TypeScript & APIs",
    city: "Harare",
    country: "Zimbabwe",
    bio: "Building fast mobile-first websites, EcoCash-ready booking portals, and internal business automation tools.",
    avatarUrl: AVATAR_PHOTOS.kudzai,
    overallLevel: 5,
    xp: 4180,
    streakDays: 19,
    experienceYears: 4,
    expectedRateUsd: 100,
    availability: "Immediate",
    completedJobs: 24,
    rating: 4.9,
    reviewCount: 22,
    portfolioCount: 11,
    portfolioHighlights: [
      { title: "MedCare Zimbabwe Clinic Booking", category: "Web Development", description: "Online appointment portal with SMS reminders.", imageUrl: getServicePhoto("development") },
      { title: "ZimFleet Dispatch Tracker", category: "Software Development", description: "Real-time delivery dashboard for Harare couriers.", imageUrl: getServicePhoto("business") },
    ],
    certificatesCount: 3,
    certificates: ["Modern Web Development", "Software Engineering & Backend Systems", "AI Tools & Business Workflow Automation"],
    skills: [
      { skillName: "Web Development", category: "digital", level: 5, assessmentScore: 96, projectVerified: true, lastUpdated: "2026-11-21" },
      { skillName: "Software Development", category: "digital", level: 5, assessmentScore: 94, projectVerified: true, lastUpdated: "2026-11-21" },
      { skillName: "AI Tools & Automation", category: "digital", level: 4, assessmentScore: 91, projectVerified: true, lastUpdated: "2026-11-11" },
    ],
    badges: ["Top Developer", "Expert Freelancer", "Five-Star Worker", "Reliable Professional"],
    workExperience: [
      { id: "exp-4", role: "Full-Stack Engineer", company: "Zambezi Digital Labs", period: "2022 – Present", description: "Architected React + Node platforms for fintech and logistics clients." },
    ],
    phone: "0774100234",
    verified: true,
  },
  {
    id: "cand-chipo",
    fullName: "Chipo Mutasa",
    headline: "Digital Marketer, Social Media Strategist & Video Editor",
    city: "Mutare",
    country: "Zimbabwe",
    bio: "Helping brands turn Instagram, TikTok, and Click-to-WhatsApp ads into measurable daily sales.",
    avatarUrl: AVATAR_PHOTOS.chipo,
    overallLevel: 4,
    xp: 2510,
    streakDays: 12,
    experienceYears: 3,
    expectedRateUsd: 30,
    availability: "Part-time",
    completedJobs: 15,
    rating: 4.8,
    reviewCount: 13,
    portfolioCount: 9,
    portfolioHighlights: [
      { title: "Manicaland Tours Ad Funnel", category: "Digital Marketing", description: "Cut lead cost by 42% using Click-to-WhatsApp reels.", imageUrl: getServicePhoto("marketing") },
    ],
    certificatesCount: 3,
    certificates: ["Digital Marketing & Performance Ads", "Social Media Management", "Video Editing"],
    skills: [
      { skillName: "Digital Marketing", category: "digital", level: 4, assessmentScore: 92, projectVerified: true, lastUpdated: "2026-11-16" },
      { skillName: "Social Media Management", category: "digital", level: 4, assessmentScore: 90, projectVerified: true, lastUpdated: "2026-11-14" },
      { skillName: "Video Editing", category: "digital", level: 3, assessmentScore: 85, projectVerified: true, lastUpdated: "2026-11-05" },
    ],
    badges: ["Fast Learner", "Five-Star Worker", "Reliable Professional"],
    workExperience: [
      { id: "exp-5", role: "Growth Specialist", company: "Eastern Highlands Commerce", period: "2023 – Present", description: "Managed social calendars and paid Meta campaigns for 12 hospitality clients." },
    ],
    phone: "0782998765",
    verified: true,
  },
  {
    id: "cand-tatenda",
    fullName: "Tatenda Sibanda",
    headline: "Certified Plumber & Solar Water Heating Technician",
    city: "Gweru",
    country: "Zimbabwe",
    bio: "Licensed residential and commercial plumber specializing in PPR piping, JoJo booster pumps, and solar geysers.",
    avatarUrl: AVATAR_PHOTOS.tatenda,
    overallLevel: 4,
    xp: 2190,
    streakDays: 7,
    experienceYears: 5,
    expectedRateUsd: 35,
    availability: "Immediate",
    completedJobs: 31,
    rating: 4.9,
    reviewCount: 27,
    portfolioCount: 8,
    portfolioHighlights: [
      { title: "200L Solar Geyser & Booster Install", category: "Plumbing", description: "Complete roof manifold and pressure-tested house reticulation.", imageUrl: getServicePhoto("plumbing") },
    ],
    certificatesCount: 2,
    certificates: ["Residential & Commercial Plumbing Practice", "Customer Service Excellence"],
    skills: [
      { skillName: "Plumbing", category: "practical", level: 5, assessmentScore: 95, projectVerified: true, lastUpdated: "2026-11-09" },
      { skillName: "Customer Service", category: "business", level: 4, assessmentScore: 89, projectVerified: true, lastUpdated: "2026-11-03" },
    ],
    badges: ["Reliable Professional", "Five-Star Worker"],
    workExperience: [
      { id: "exp-6", role: "Master Plumber", company: "Midlands Pipe & Solar", period: "2021 – Present", description: "Completed 120+ residential and school plumbing installations." },
    ],
    phone: "0773556112",
    verified: true,
  },
  {
    id: "cand-blessing",
    fullName: "Blessing Dube",
    headline: "SME Accountant, Bookkeeper & Business Consultant",
    city: "Harare",
    country: "Zimbabwe",
    bio: "Helping SMEs reconcile EcoCash/bank ledgers, prepare monthly P&L statements, and tighten financial controls.",
    avatarUrl: AVATAR_PHOTOS.blessing,
    overallLevel: 4,
    xp: 2640,
    streakDays: 16,
    experienceYears: 4,
    expectedRateUsd: 25,
    availability: "Weekends",
    completedJobs: 14,
    rating: 4.8,
    reviewCount: 12,
    portfolioCount: 6,
    portfolioHighlights: [
      { title: "Multi-Branch Retail Reconciliation System", category: "Accounting", description: "Automated daily EcoCash & USD till reporting.", imageUrl: getServicePhoto("business") },
    ],
    certificatesCount: 3,
    certificates: ["Practical Accounting & Financial Statements", "Small Business Bookkeeping", "Data Analysis"],
    skills: [
      { skillName: "Accounting", category: "business", level: 4, assessmentScore: 93, projectVerified: true, lastUpdated: "2026-11-17" },
      { skillName: "Bookkeeping", category: "business", level: 5, assessmentScore: 95, projectVerified: true, lastUpdated: "2026-11-17" },
      { skillName: "Data Analysis", category: "digital", level: 3, assessmentScore: 87, projectVerified: true, lastUpdated: "2026-11-02" },
    ],
    badges: ["Rising Entrepreneur", "Reliable Professional", "Five-Star Worker"],
    workExperience: [
      { id: "exp-7", role: "Accounts Officer", company: "Highveld Distributors", period: "2022 – Present", description: "Managed receivables, payables, and multi-currency statutory filings." },
    ],
    phone: "0784112345",
    verified: true,
  },
];

const LEGACY_SEED_JOB_IDS = new Set(["job-eco-1", "job-eco-2", "job-eco-3"]);

const SEED_JOBS: EmployerJob[] = [
  {
    id: "job-upd-1",
    employerId: "emp-demo",
    companyName: "Zambezi Pay Fintech",
    title: "UI/UX & Product Designer (Mobile EcoCash Checkout)",
    employmentType: "Freelance Project",
    category: "design",
    description:
      "Redesign our 3-step mobile checkout and merchant dashboard for low-bandwidth Android users across Zimbabwe, including interactive Figma prototypes and developer handoff specs.",
    requiredSkills: ["UI/UX Design", "Graphic Design", "Communication"],
    minLevel: 3,
    budgetUsd: 420,
    budgetPeriod: "fixed",
    city: "Harare",
    remoteAllowed: true,
    status: "open",
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
  {
    id: "job-upd-2",
    employerId: "emp-demo",
    companyName: "Kubatana Logistics ZW",
    title: "React & TypeScript Frontend Engineer",
    employmentType: "Full-time",
    category: "development",
    description:
      "Build and maintain our live fleet dispatch board, customer parcel tracking portal, and automated WhatsApp status notifications using React, TypeScript, and REST APIs.",
    requiredSkills: ["Web Development", "Software Development", "AI Tools & Automation"],
    minLevel: 4,
    budgetUsd: 950,
    budgetPeriod: "monthly",
    city: "Harare",
    remoteAllowed: true,
    status: "open",
    createdAt: new Date(Date.now() - 3600000 * 14).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
  {
    id: "job-upd-3",
    employerId: "emp-demo",
    companyName: "Savanna AgriTech",
    title: "AI Workflow & Data Automation Specialist",
    employmentType: "Part-time",
    category: "development",
    description:
      "Automate weekly farmer intake reports, clean supplier spreadsheets, and build structured AI prompt workflows for regional agronomy teams.",
    requiredSkills: ["AI Tools & Automation", "Data Analysis", "Microsoft Office"],
    minLevel: 3,
    budgetUsd: 380,
    budgetPeriod: "monthly",
    city: "Bulawayo",
    remoteAllowed: true,
    status: "open",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
  {
    id: "job-upd-4",
    employerId: "emp-demo",
    companyName: "Victoria Falls Safari Co.",
    title: "Performance Social Media & Reels Strategist",
    employmentType: "Freelance Project",
    category: "marketing",
    description:
      "Produce 12 short-form travel Reels, run Click-to-WhatsApp Meta campaigns, and deliver weekly booking conversion analytics.",
    requiredSkills: ["Digital Marketing", "Social Media Management", "Video Editing"],
    minLevel: 3,
    budgetUsd: 260,
    budgetPeriod: "fixed",
    city: "Victoria Falls",
    remoteAllowed: true,
    status: "open",
    createdAt: new Date(Date.now() - 86400000 * 1.5).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
  {
    id: "job-upd-5",
    employerId: "emp-demo",
    companyName: "Mbare Fresh Wholesale",
    title: "Multi-Currency Bookkeeper & EcoCash Reconciliation Officer",
    employmentType: "Part-time",
    category: "business",
    description:
      "Reconcile daily USD and ZWG EcoCash/bank settlements, track supplier invoices, and prepare monthly profit-and-loss summaries.",
    requiredSkills: ["Bookkeeping", "Accounting", "Financial Literacy"],
    minLevel: 3,
    budgetUsd: 320,
    budgetPeriod: "monthly",
    city: "Harare",
    remoteAllowed: false,
    status: "open",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
  {
    id: "job-upd-6",
    employerId: "emp-demo",
    companyName: "Midlands Solar & Boreholes",
    title: "SME Project Coordinator & Client Operations Lead",
    employmentType: "Full-time",
    category: "business",
    description:
      "Schedule technician site visits across Midlands, manage material procurement budgets, and oversee post-installation client sign-off.",
    requiredSkills: ["Project Management", "Business Management", "Customer Service"],
    minLevel: 4,
    budgetUsd: 620,
    budgetPeriod: "monthly",
    city: "Gweru",
    remoteAllowed: false,
    status: "open",
    createdAt: new Date(Date.now() - 86400000 * 2.5).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
  {
    id: "job-upd-7",
    employerId: "emp-demo",
    companyName: "Harare Commerce Network",
    title: "B2B Sales & Merchant Onboarding Executive",
    employmentType: "Full-time",
    category: "business",
    description:
      "Onboard retail pharmacies, hardware stores, and SME suppliers onto our B2B wholesale ordering network with clear consultative demos.",
    requiredSkills: ["Sales", "Communication", "Customer Relations"],
    minLevel: 3,
    budgetUsd: 480,
    budgetPeriod: "monthly",
    city: "Harare",
    remoteAllowed: false,
    status: "open",
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
  {
    id: "job-upd-8",
    employerId: "emp-demo",
    companyName: "SunPower Infrastructure ZW",
    title: "Solar Inverter & Commercial Electrical Technician",
    employmentType: "Short-term Gig",
    category: "electrical",
    description:
      "Install and commission a 10kVA hybrid solar inverter, changeover DB board, surge protection, and earthing test for an office block in Suburbs.",
    requiredSkills: ["Electrical Work", "Project Management", "Customer Service"],
    minLevel: 3,
    budgetUsd: 165,
    budgetPeriod: "fixed",
    city: "Bulawayo",
    remoteAllowed: false,
    status: "open",
    createdAt: new Date(Date.now() - 86400000 * 3.5).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
  {
    id: "job-upd-9",
    employerId: "emp-demo",
    companyName: "Avondale Estates Management",
    title: "Certified Plumber & Borehole Booster Pump Installer",
    employmentType: "Short-term Gig",
    category: "plumbing",
    description:
      "Install a 5,000L JoJo tank stand manifold, pressure booster pump, non-return valves, and inspect PPR bathroom lines across 4 townhouses.",
    requiredSkills: ["Plumbing", "Customer Service"],
    minLevel: 3,
    budgetUsd: 140,
    budgetPeriod: "fixed",
    city: "Harare",
    remoteAllowed: false,
    status: "open",
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
  {
    id: "job-upd-10",
    employerId: "emp-demo",
    companyName: "Chitungwiza Steel Works",
    title: "Commercial Metalwork & Security Gate Fabricator",
    employmentType: "Temporary",
    category: "construction",
    description:
      "Fabricate and arc-weld 3 sliding driveway gates and window burglar bars to exact architectural measurements with anti-rust primer finish.",
    requiredSkills: ["Welding", "Carpentry"],
    minLevel: 3,
    budgetUsd: 290,
    budgetPeriod: "fixed",
    city: "Chitungwiza",
    remoteAllowed: false,
    status: "open",
    createdAt: new Date(Date.now() - 86400000 * 4.5).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
  {
    id: "job-upd-11",
    employerId: "emp-demo",
    companyName: "Mutare Artisans Hub",
    title: "E-Commerce Product & Corporate Event Photographer",
    employmentType: "Freelance Project",
    category: "photography",
    description:
      "Shoot and colour-correct 60 studio product photos for an export craft catalogue plus half-day coverage of our regional SME showcase.",
    requiredSkills: ["Photography", "Graphic Design"],
    minLevel: 2,
    budgetUsd: 120,
    budgetPeriod: "fixed",
    city: "Mutare",
    remoteAllowed: false,
    status: "open",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
  {
    id: "job-upd-12",
    employerId: "emp-demo",
    companyName: "Pan-African Advisory Group",
    title: "Executive Virtual Assistant & Tender Proposal Writer",
    employmentType: "Part-time",
    category: "writing",
    description:
      "Prepare structured NGO and corporate tender responses, format executive Word/Excel packs, and coordinate regional stakeholder calendars.",
    requiredSkills: ["Administration", "Business Writing", "Microsoft Office"],
    minLevel: 3,
    budgetUsd: 340,
    budgetPeriod: "monthly",
    city: "Harare",
    remoteAllowed: true,
    status: "open",
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    shortlistedCandidateIds: [],
    invitedCandidateIds: [],
  },
];

const SEED_SERVICES: SampleService[] = [
  {
    id: "svc-logo-15",
    title: "Professional Logo Design & Brand Starter Kit",
    description: "Custom vector logo with 2 concepts, transparent PNGs, and WhatsApp profile avatar ready in 48 hours.",
    price: 15,
    category: "design",
    worker_type: "skilled",
    city: "Harare",
    location: "Avondale, Harare",
    deliveryDays: 2,
    seller_id: "cand-tariro",
    sellerName: "Tariro Moyo",
    sellerLevel: 4,
    rating: 4.9,
    reviewsCount: 16,
    image_url: getServicePhoto("design"),
  },
  {
    id: "svc-web-100",
    title: "Mobile-First Business Website Development",
    description: "Fast responsive 5-page React website with WhatsApp lead button, service showcase, and SEO setup.",
    price: 100,
    category: "development",
    worker_type: "skilled",
    city: "Harare",
    location: "CBD, Harare",
    deliveryDays: 7,
    seller_id: "cand-kudzai",
    sellerName: "Kudzai Makoni",
    sellerLevel: 5,
    rating: 4.9,
    reviewsCount: 22,
    image_url: getServicePhoto("development"),
  },
  {
    id: "svc-social-30",
    title: "Social Media Management & Weekly Content Pack",
    description: "12 branded posts, captions, hashtag strategy, and monthly reach report for Instagram & Facebook.",
    price: 30,
    category: "marketing",
    worker_type: "skilled",
    city: "Mutare",
    location: "Mutare Central",
    deliveryDays: 5,
    seller_id: "cand-chipo",
    sellerName: "Chipo Mutasa",
    sellerLevel: 4,
    rating: 4.8,
    reviewsCount: 13,
    image_url: getServicePhoto("marketing"),
  },
  {
    id: "svc-photo-20",
    title: "Event & Product Photography Session",
    description: "Crisp high-resolution edited photos for products, portraits, or corporate events delivered via online gallery.",
    price: 20,
    category: "photography",
    worker_type: "skilled",
    city: "Bulawayo",
    location: "Suburbs, Bulawayo",
    deliveryDays: 2,
    seller_id: "cand-rumbidzai",
    sellerName: "Rumbidzai Ndlovu",
    sellerLevel: 5,
    rating: 4.8,
    reviewsCount: 11,
    image_url: getServicePhoto("photography"),
  },
  {
    id: "svc-plumb-quote",
    title: "Residential Plumbing, Leak Fix & Solar Geysers",
    description: "Emergency pipe repairs, borehole tank pump installs, and bathroom fitting. Quotation required after site check.",
    price: 0,
    priceLabel: "Quotation required",
    category: "plumbing",
    worker_type: "unskilled",
    city: "Gweru",
    location: "Gweru & Midlands",
    deliveryDays: 1,
    seller_id: "cand-tatenda",
    sellerName: "Tatenda Sibanda",
    sellerLevel: 5,
    rating: 4.9,
    reviewsCount: 27,
    image_url: getServicePhoto("plumbing"),
  },
  {
    id: "svc-video-10",
    title: "Short-Form Video Editing & Burned Captions",
    description: "Sharp 45-second TikTok, Reel, or promo video edit with colour grading, clean audio, and dynamic captions.",
    price: 10,
    category: "video",
    worker_type: "skilled",
    city: "Mutare",
    location: "Remote / Mutare",
    deliveryDays: 1,
    seller_id: "cand-chipo",
    sellerName: "Chipo Mutasa",
    sellerLevel: 4,
    rating: 4.8,
    reviewsCount: 9,
    image_url: getServicePhoto("video"),
  },
  {
    id: "svc-biz-25",
    title: "Business Consultation & EcoCash Bookkeeping Setup",
    description: "60-minute SME financial audit, pricing review, and clean daily ledger template setup.",
    price: 25,
    category: "business",
    worker_type: "skilled",
    city: "Harare",
    location: "Borrowdale, Harare",
    deliveryDays: 2,
    seller_id: "cand-blessing",
    sellerName: "Blessing Dube",
    sellerLevel: 4,
    rating: 4.8,
    reviewsCount: 12,
    image_url: getServicePhoto("business"),
  },
];

function createDefaultState(): EcosystemState {
  return {
    activeRole: "seeker",
    myPassport: {
      id: "me-user",
      fullName: "Nyasha Gumbo",
      headline: "Aspiring Digital Designer & Freelancer",
      city: "Harare",
      country: "Zimbabwe",
      bio: "Building verified practical skills through Learn & Earn to deliver high-value freelance and full-time work across Zimbabwe.",
      avatarUrl: AVATAR_PHOTOS.nyasha,
      overallLevel: 2,
      xp: 340,
      streakDays: 3,
      experienceYears: 1,
      expectedRateUsd: 20,
      availability: "Immediate",
      completedJobs: 1,
      rating: 4.8,
      reviewCount: 1,
      portfolioCount: 1,
      portfolioHighlights: [
        {
          title: "Local Bakery Launch Flyer",
          category: "Graphic Design",
          description: "Promotional WhatsApp status campaign and brand colour sheet.",
          imageUrl: getServicePhoto("design"),
        },
      ],
      certificatesCount: 0,
      certificates: [],
      skills: [
        {
          skillName: "Graphic Design",
          category: "digital",
          level: 2,
          assessmentScore: 78,
          projectVerified: false,
          lastUpdated: new Date().toISOString().slice(0, 10),
        },
        {
          skillName: "Communication",
          category: "professional",
          level: 1,
          projectVerified: false,
          lastUpdated: new Date().toISOString().slice(0, 10),
        },
      ],
      badges: ["Fast Learner"],
      workExperience: [
        {
          id: "my-exp-1",
          role: "Junior Creative Assistant",
          company: "Harare Community Print",
          period: "2025 – Present",
          description: "Assisted SME walk-in clients with flyers, business cards, and social graphics.",
        },
      ],
      phone: "0771234567",
      verified: true,
    },
    enrollments: {
      "graphic-design": {
        courseSlug: "graphic-design",
        enrolledAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        completedLessonIds: ["graphic-design-lesson-1"],
        quizPassed: false,
      },
    },
    certificates: [],
    candidates: SEED_CANDIDATES,
    employerProfile: {
      companyName: "ZimCart Digital & Logistics",
      industry: "E-Commerce & Retail",
      city: "Harare",
      website: "https://zimcart.co.zw",
      description: "Fast-growing Zimbabwean commerce company hiring verified digital, business, and practical talent.",
      verified: true,
    },
    employerJobs: SEED_JOBS,
    applications: [],
    marketplaceServices: SEED_SERVICES,
    walletTransactions: [
      {
        id: "tx-1",
        type: "earning",
        title: "Logo & Flyer Package Payout",
        counterparty: "Mbare Fresh Mart",
        amountUsd: 45,
        currency: "USD",
        status: "completed",
        method: "EcoCash",
        reference: "ECO-89412A",
        phone: "0771234567",
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      },
      {
        id: "tx-2",
        type: "earning",
        title: "Social Media Banner Design",
        counterparty: "Highveld Solar",
        amountUsd: 30,
        currency: "USD",
        status: "pending",
        method: "EcoCash",
        reference: "ECO-89941B",
        phone: "0771234567",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: "tx-3",
        type: "withdrawal",
        title: "EcoCash Wallet Withdrawal",
        counterparty: "0771234567",
        amountUsd: 20,
        currency: "USD",
        status: "completed",
        method: "EcoCash",
        reference: "WD-77231C",
        phone: "0771234567",
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
    ],
    reports: [
      {
        id: "rep-1",
        targetType: "listing",
        targetName: "Suspicious $5000 Guaranteed Grant Service",
        reason: "Upfront fee solicitation flagged by automated keyword review.",
        status: "open",
        createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
      },
      {
        id: "rep-2",
        targetType: "account",
        targetName: "Unverified Bulk Employer Account #442",
        reason: "Duplicate job postings requesting off-platform registration fees.",
        status: "open",
        createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
      },
    ],
    customCategories: [],
    weeklyChallenge: {
      title: "Complete 3 Skills Lessons & Pass 1 Assessment",
      description: "Build momentum toward Level 3 Intermediate this week.",
      xpBonus: 150,
      targetLessons: 3,
      completedLessons: 1,
    },
  };
}

let memoryState: EcosystemState = loadInitialState();
const listeners = new Set<() => void>();

function loadInitialState(): EcosystemState {
  if (typeof window === "undefined") return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<EcosystemState>;
    const def = createDefaultState();

    // Migrate away legacy seed jobs while preserving any user-posted custom jobs
    let employerJobs = def.employerJobs;
    if (Array.isArray(parsed.employerJobs)) {
      const customJobs = parsed.employerJobs.filter(
        (j) => !LEGACY_SEED_JOB_IDS.has(j.id) && !def.employerJobs.some((d) => d.id === j.id)
      );
      const updatedInStorage = parsed.employerJobs.filter((j) =>
        def.employerJobs.some((d) => d.id === j.id)
      );
      const mergedSeeds =
        updatedInStorage.length > 0
          ? def.employerJobs.map((d) => updatedInStorage.find((u) => u.id === d.id) ?? d)
          : def.employerJobs;
      employerJobs = [...customJobs, ...mergedSeeds];
    }

    const migratedServices = (
      Array.isArray(parsed.marketplaceServices)
        ? parsed.marketplaceServices
        : def.marketplaceServices
    ).map((svc) => ({
      ...svc,
      image_url: svc.image_url || getServicePhoto(svc.category),
    }));

    const migratedCandidates = (
      Array.isArray(parsed.candidates) ? parsed.candidates : def.candidates
    ).map((cand) => ({
      ...cand,
      avatarUrl: cand.avatarUrl || getCandidateAvatar(cand.id),
      portfolioHighlights: (cand.portfolioHighlights || []).map((p) => ({
        ...p,
        imageUrl: p.imageUrl || getServicePhoto(p.category),
      })),
    }));

    const rawPassport = { ...def.myPassport, ...(parsed.myPassport ?? {}) };
    const migratedPassport: TalentCandidate = {
      ...rawPassport,
      avatarUrl: rawPassport.avatarUrl || getCandidateAvatar(rawPassport.id),
      portfolioHighlights: (rawPassport.portfolioHighlights || []).map((p) => ({
        ...p,
        imageUrl: p.imageUrl || getServicePhoto(p.category),
      })),
    };

    return {
      ...def,
      ...parsed,
      employerJobs,
      marketplaceServices: migratedServices,
      candidates: migratedCandidates,
      myPassport: migratedPassport,
      employerProfile: { ...def.employerProfile, ...(parsed.employerProfile ?? {}) },
      weeklyChallenge: { ...def.weeklyChallenge, ...(parsed.weeklyChallenge ?? {}) },
    };
  } catch {
    return createDefaultState();
  }
}

function updateState(updater: (prev: EcosystemState) => EcosystemState) {
  memoryState = updater(memoryState);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
    } catch {
      // Ignore storage quota errors
    }
  }
  listeners.forEach((fn) => fn());
}

function recalculateOverallLevel(passport: TalentCandidate): SkillLevelNumber {
  if (!passport.skills.length) return 1;
  const maxSkill = Math.max(...passport.skills.map((s) => s.level)) as SkillLevelNumber;
  const avg =
    passport.skills.reduce((sum, s) => sum + s.level, 0) / passport.skills.length;
  const blended = Math.round((maxSkill * 0.65 + avg * 0.35));
  return Math.min(6, Math.max(1, blended)) as SkillLevelNumber;
}

export const ecosystemActions = {
  setActiveRole(activeRole: "seeker" | "employer") {
    updateState((s) => ({ ...s, activeRole }));
  },

  syncAuthUser(fullName?: string | null, city?: string | null, bio?: string | null, phone?: string | null) {
    if (!fullName) return;
    updateState((s) => ({
      ...s,
      myPassport: {
        ...s.myPassport,
        fullName: fullName || s.myPassport.fullName,
        city: city || s.myPassport.city,
        bio: bio || s.myPassport.bio,
        phone: phone || s.myPassport.phone,
      },
    }));
  },

  updatePassport(partial: Partial<TalentCandidate>) {
    updateState((s) => {
      const nextPassport = { ...s.myPassport, ...partial };
      nextPassport.overallLevel = recalculateOverallLevel(nextPassport);
      return { ...s, myPassport: nextPassport };
    });
  },

  addWorkExperience(exp: Omit<WorkExperienceItem, "id">) {
    updateState((s) => ({
      ...s,
      myPassport: {
        ...s.myPassport,
        workExperience: [
          { ...exp, id: `exp-${Date.now()}` },
          ...s.myPassport.workExperience,
        ],
      },
    }));
  },

  addPortfolioWork(title: string, category: string, description: string) {
    updateState((s) => {
      const portfolioCount = s.myPassport.portfolioCount + 1;
      const updatedSkills = s.myPassport.skills.map((sk) => {
        const hasCert = s.certificates.some(
          (c) => c.skillName.toLowerCase() === sk.skillName.toLowerCase()
        );
        const newLevel = computeSkillLevelFromEvidence({
          assessmentPassed: (sk.assessmentScore ?? 0) >= 70,
          projectPassed: sk.projectVerified,
          hasCertificate: hasCert,
          portfolioCount,
          completedJobs: s.myPassport.completedJobs,
          avgRating: s.myPassport.rating,
        });
        return { ...sk, level: Math.max(sk.level, newLevel) as SkillLevelNumber };
      });
      const nextPassport: TalentCandidate = {
        ...s.myPassport,
        portfolioCount,
        portfolioHighlights: [
          { title, category, description, imageUrl: getServicePhoto(category) },
          ...s.myPassport.portfolioHighlights,
        ],
        skills: updatedSkills,
        xp: s.myPassport.xp + 40,
      };
      nextPassport.overallLevel = recalculateOverallLevel(nextPassport);
      return { ...s, myPassport: nextPassport };
    });
  },

  enrollInCourse(courseSlug: string) {
    updateState((s) => {
      if (s.enrollments[courseSlug]) return s;
      return {
        ...s,
        enrollments: {
          ...s.enrollments,
          [courseSlug]: {
            courseSlug,
            enrolledAt: new Date().toISOString(),
            completedLessonIds: [],
            quizPassed: false,
          },
        },
      };
    });
  },

  completeLesson(courseSlug: string, lessonId: string) {
    updateState((s) => {
      const existing = s.enrollments[courseSlug] ?? {
        courseSlug,
        enrolledAt: new Date().toISOString(),
        completedLessonIds: [],
        quizPassed: false,
      };
      if (existing.completedLessonIds.includes(lessonId)) return s;
      const nextLessons = [...existing.completedLessonIds, lessonId];
      const nextChallengeCount = Math.min(
        s.weeklyChallenge.targetLessons,
        s.weeklyChallenge.completedLessons + 1
      );
      return {
        ...s,
        enrollments: {
          ...s.enrollments,
          [courseSlug]: {
            ...existing,
            completedLessonIds: nextLessons,
          },
        },
        myPassport: {
          ...s.myPassport,
          xp: s.myPassport.xp + 30,
          streakDays: Math.max(1, s.myPassport.streakDays),
        },
        weeklyChallenge: {
          ...s.weeklyChallenge,
          completedLessons: nextChallengeCount,
        },
      };
    });
  },

  recordQuizAttempt(courseSlug: string, score: number, passed: boolean) {
    const course = getCourseBySlug(courseSlug);
    if (!course) return;
    updateState((s) => {
      const existing = s.enrollments[courseSlug] ?? {
        courseSlug,
        enrolledAt: new Date().toISOString(),
        completedLessonIds: [],
        quizPassed: false,
      };
      const wasPassed = existing.quizPassed;
      const nowPassed = wasPassed || passed;

      const idx = s.myPassport.skills.findIndex(
        (sk) => sk.skillName.toLowerCase() === course.skillName.toLowerCase()
      );
      const nextSkills = [...s.myPassport.skills];
      const currentSkill: UserSkill =
        idx >= 0
          ? nextSkills[idx]
          : {
              skillName: course.skillName,
              category: course.category,
              level: 1,
              projectVerified: false,
              lastUpdated: new Date().toISOString().slice(0, 10),
            };

      const computedLevel = computeSkillLevelFromEvidence({
        assessmentPassed: nowPassed,
        projectPassed: currentSkill.projectVerified,
        hasCertificate: Boolean(currentSkill.certificateId),
        portfolioCount: s.myPassport.portfolioCount,
        completedJobs: s.myPassport.completedJobs,
        avgRating: s.myPassport.rating,
      });

      const updatedSkill: UserSkill = {
        ...currentSkill,
        assessmentScore: Math.max(currentSkill.assessmentScore ?? 0, score),
        level: Math.max(currentSkill.level, computedLevel) as SkillLevelNumber,
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      if (idx >= 0) nextSkills[idx] = updatedSkill;
      else nextSkills.push(updatedSkill);

      const nextBadges = [...s.myPassport.badges];
      if (passed && score >= 80 && !nextBadges.includes("Fast Learner")) {
        nextBadges.push("Fast Learner");
      }

      const nextPassport: TalentCandidate = {
        ...s.myPassport,
        skills: nextSkills,
        badges: nextBadges,
        xp: s.myPassport.xp + (passed && !wasPassed ? 80 : 15),
      };
      nextPassport.overallLevel = recalculateOverallLevel(nextPassport);

      return {
        ...s,
        enrollments: {
          ...s.enrollments,
          [courseSlug]: {
            ...existing,
            quizScore: Math.max(existing.quizScore ?? 0, score),
            quizPassed: nowPassed,
          },
        },
        myPassport: nextPassport,
      };
    });
  },

  recordProjectEvaluation(
    courseSlug: string,
    submissionText: string,
    feedback: NonNullable<CourseEnrollment["projectFeedback"]>
  ): CertificateRecord | null {
    const course = getCourseBySlug(courseSlug);
    if (!course) return null;

    let issuedCert: CertificateRecord | null = null;
    updateState((s) => {
      const existing = s.enrollments[courseSlug] ?? {
        courseSlug,
        enrolledAt: new Date().toISOString(),
        completedLessonIds: [],
        quizPassed: false,
      };

      const quizPassed = existing.quizPassed;
      const shouldIssue = quizPassed && feedback.passed;

      let certId = existing.certificateId;
      let nextCerts = s.certificates;
      let nextCertNames = s.myPassport.certificates;

      if (shouldIssue && !certId) {
        certId = `cert-${courseSlug}-${Date.now().toString(36)}`;
        const newCert: CertificateRecord = {
          id: certId,
          courseSlug,
          courseTitle: course.title,
          skillName: course.skillName,
          category: course.category,
          score: Math.round(((existing.quizScore ?? 75) + feedback.score) / 2),
          issuedAt: new Date().toISOString(),
          holderName: s.myPassport.fullName,
          verificationCode: `ZH-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          aiSummary: feedback.summary,
        };
        issuedCert = newCert;
        nextCerts = [newCert, ...s.certificates];
        nextCertNames = [course.title, ...s.myPassport.certificates];
      }

      const idx = s.myPassport.skills.findIndex(
        (sk) => sk.skillName.toLowerCase() === course.skillName.toLowerCase()
      );
      const nextSkills = [...s.myPassport.skills];
      const baseSkill: UserSkill =
        idx >= 0
          ? nextSkills[idx]
          : {
              skillName: course.skillName,
              category: course.category,
              level: 1,
              projectVerified: false,
              lastUpdated: new Date().toISOString().slice(0, 10),
            };

      const projectVerified = baseSkill.projectVerified || feedback.passed;
      const computedLevel = computeSkillLevelFromEvidence({
        assessmentPassed: quizPassed,
        projectPassed: projectVerified,
        hasCertificate: Boolean(certId),
        portfolioCount: s.myPassport.portfolioCount,
        completedJobs: s.myPassport.completedJobs,
        avgRating: s.myPassport.rating,
      });

      const updatedSkill: UserSkill = {
        ...baseSkill,
        projectVerified,
        certificateId: certId,
        level: Math.max(baseSkill.level, computedLevel) as SkillLevelNumber,
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      if (idx >= 0) nextSkills[idx] = updatedSkill;
      else nextSkills.push(updatedSkill);

      const nextBadges = [...s.myPassport.badges];
      if (
        shouldIssue &&
        (course.slug === "graphic-design" || course.slug === "ui-ux-design") &&
        !nextBadges.includes("Certified Designer")
      ) {
        nextBadges.push("Certified Designer");
      }
      if (
        shouldIssue &&
        course.category === "business" &&
        !nextBadges.includes("Rising Entrepreneur")
      ) {
        nextBadges.push("Rising Entrepreneur");
      }
      if (
        updatedSkill.level >= 4 &&
        (course.slug === "web-development" || course.slug === "software-development") &&
        !nextBadges.includes("Top Developer")
      ) {
        nextBadges.push("Top Developer");
      }

      const nextPassport: TalentCandidate = {
        ...s.myPassport,
        skills: nextSkills,
        badges: nextBadges,
        certificatesCount: nextCerts.length,
        certificates: nextCertNames,
        xp: s.myPassport.xp + (feedback.passed ? course.xpReward : 25),
        streakDays: s.myPassport.streakDays + 1,
      };
      nextPassport.overallLevel = recalculateOverallLevel(nextPassport);

      return {
        ...s,
        enrollments: {
          ...s.enrollments,
          [courseSlug]: {
            ...existing,
            projectSubmission: submissionText,
            projectFeedback: feedback,
            certificateId: certId,
          },
        },
        certificates: nextCerts,
        myPassport: nextPassport,
      };
    });

    return issuedCert;
  },

  saveEmployerProfile(employerProfile: EmployerProfile) {
    updateState((s) => ({ ...s, employerProfile }));
  },

  postEmployerJob(
    job: Omit<
      EmployerJob,
      "id" | "employerId" | "createdAt" | "status" | "shortlistedCandidateIds" | "invitedCandidateIds"
    >
  ) {
    const newJob: EmployerJob = {
      ...job,
      id: `job-eco-${Date.now().toString(36)}`,
      employerId: "emp-me",
      createdAt: new Date().toISOString(),
      status: "open",
      shortlistedCandidateIds: [],
      invitedCandidateIds: [],
    };
    updateState((s) => ({
      ...s,
      employerJobs: [newJob, ...s.employerJobs],
    }));
    return newJob;
  },

  toggleShortlist(jobId: string, candidateId: string) {
    updateState((s) => ({
      ...s,
      employerJobs: s.employerJobs.map((j) => {
        if (j.id !== jobId) return j;
        const exists = j.shortlistedCandidateIds.includes(candidateId);
        return {
          ...j,
          shortlistedCandidateIds: exists
            ? j.shortlistedCandidateIds.filter((id) => id !== candidateId)
            : [...j.shortlistedCandidateIds, candidateId],
        };
      }),
    }));
  },

  inviteCandidate(jobId: string, candidateId: string) {
    updateState((s) => ({
      ...s,
      employerJobs: s.employerJobs.map((j) => {
        if (j.id !== jobId) return j;
        if (j.invitedCandidateIds.includes(candidateId)) return j;
        return {
          ...j,
          invitedCandidateIds: [...j.invitedCandidateIds, candidateId],
        };
      }),
    }));
  },

  hireCandidate(jobId: string, candidateId: string) {
    updateState((s) => ({
      ...s,
      employerJobs: s.employerJobs.map((j) =>
        j.id === jobId
          ? { ...j, hiredCandidateId: candidateId, status: "in_progress" }
          : j
      ),
    }));
  },

  completeEmployerJob(jobId: string) {
    updateState((s) => ({
      ...s,
      employerJobs: s.employerJobs.map((j) =>
        j.id === jobId ? { ...j, status: "completed" } : j
      ),
    }));
  },

  applyToJob(jobId: string, coverNote: string, proposedRateUsd: number) {
    updateState((s) => ({
      ...s,
      applications: [
        {
          id: `app-${Date.now().toString(36)}`,
          jobId,
          candidateId: s.myPassport.id,
          candidateName: s.myPassport.fullName,
          coverNote,
          proposedRateUsd,
          status: "applied",
          createdAt: new Date().toISOString(),
        },
        ...s.applications,
      ],
    }));
  },

  addServiceListing(service: Omit<SampleService, "id">) {
    updateState((s) => ({
      ...s,
      marketplaceServices: [
        { ...service, id: `svc-${Date.now().toString(36)}` },
        ...s.marketplaceServices,
      ],
    }));
  },

  recordWalletTransaction(tx: Omit<WalletTransaction, "id" | "createdAt">) {
    const record: WalletTransaction = {
      ...tx,
      id: `tx-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
    };
    updateState((s) => ({
      ...s,
      walletTransactions: [record, ...s.walletTransactions],
    }));
    return record;
  },

  resolveReport(id: string, status: "resolved" | "dismissed") {
    updateState((s) => ({
      ...s,
      reports: s.reports.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
  },

  toggleCandidateVerification(candidateId: string) {
    updateState((s) => ({
      ...s,
      candidates: s.candidates.map((c) =>
        c.id === candidateId ? { ...c, verified: !c.verified } : c
      ),
    }));
  },

  addAdminCategory(name: string, group: string) {
    updateState((s) => ({
      ...s,
      customCategories: [...s.customCategories, { name, group }],
    }));
  },
};

export function useEcosystem() {
  const [state, setState] = useState<EcosystemState>(() => memoryState);
  useEffect(() => {
    const onUpdate = () => setState(memoryState);
    listeners.add(onUpdate);
    return () => {
      listeners.delete(onUpdate);
    };
  }, []);

  const wallet = computeWalletSummary(state.walletTransactions);
  return { state, wallet, actions: ecosystemActions };
}

export function computeWalletSummary(txs: WalletTransaction[]) {
  let earnings = 0;
  let pending = 0;
  let outgoing = 0;
  let withdrawals = 0;

  for (const tx of txs) {
    if (tx.type === "earning") {
      if (tx.status === "pending") pending += tx.amountUsd;
      else earnings += tx.amountUsd;
    } else if (tx.type === "withdrawal") {
      withdrawals += tx.amountUsd;
      outgoing += tx.amountUsd;
    } else {
      outgoing += tx.amountUsd;
    }
  }

  // Include base starter demo earnings credit if balance would go negative from purchases
  const availableBalance = Math.max(0, earnings - outgoing + 100);
  return {
    availableBalance,
    totalEarnings: earnings,
    pendingPayments: pending,
    completedCount: txs.filter((t) => t.status === "completed" || t.status === "demonstration").length,
    withdrawals,
  };
}
