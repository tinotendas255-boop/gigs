import serviceDesign from "@/assets/photos/service-design.jpg";
import serviceWeb from "@/assets/photos/service-web.jpg";
import serviceMarketing from "@/assets/photos/service-marketing.jpg";
import servicePhoto from "@/assets/photos/service-photo.jpg";
import servicePlumbing from "@/assets/photos/service-plumbing.jpg";
import serviceVideo from "@/assets/photos/service-video.jpg";
import serviceBusiness from "@/assets/photos/service-business.jpg";
import serviceConstruction from "@/assets/photos/service-construction.jpg";
import serviceWriting from "@/assets/photos/service-writing.jpg";
import dashboardWorkspace from "@/assets/photos/dashboard-workspace.jpg";
import heroWorkspace from "@/assets/hero-workspace.jpg";
import teamCollaboration from "@/assets/team-collaboration.jpg";

import avatarTariro from "@/assets/photos/avatar-tariro.jpg";
import avatarKudzai from "@/assets/photos/avatar-kudzai.jpg";
import avatarChipo from "@/assets/photos/avatar-chipo.jpg";
import avatarTatenda from "@/assets/photos/avatar-tatenda.jpg";
import avatarRumbidzai from "@/assets/photos/avatar-rumbidzai.jpg";
import avatarBlessing from "@/assets/photos/avatar-blessing.jpg";
import avatarNyasha from "@/assets/photos/avatar-nyasha.jpg";

export const DASHBOARD_WORKSPACE_PHOTO = dashboardWorkspace;
export const HERO_WORKSPACE_PHOTO = heroWorkspace;
export const TEAM_COLLABORATION_PHOTO = teamCollaboration;

export const AVATAR_PHOTOS = {
  tariro: avatarTariro,
  kudzai: avatarKudzai,
  chipo: avatarChipo,
  tatenda: avatarTatenda,
  rumbidzai: avatarRumbidzai,
  blessing: avatarBlessing,
  nyasha: avatarNyasha,
} as const;

export const CATEGORY_PHOTOS: Record<string, string> = {
  design: serviceDesign,
  "graphic design": serviceDesign,
  "ui/ux design": serviceDesign,
  "brand & packaging design": serviceDesign,
  development: serviceWeb,
  "web development": serviceWeb,
  "software development": serviceWeb,
  "python programming": serviceWeb,
  "data analysis": serviceBusiness,
  marketing: serviceMarketing,
  "digital marketing": serviceMarketing,
  "social media management": serviceMarketing,
  photography: servicePhoto,
  plumbing: servicePlumbing,
  electrical: serviceConstruction,
  construction: serviceConstruction,
  welding: serviceConstruction,
  carpentry: serviceConstruction,
  video: serviceVideo,
  "video editing": serviceVideo,
  business: serviceBusiness,
  accounting: serviceBusiness,
  bookkeeping: serviceBusiness,
  entrepreneurship: serviceBusiness,
  writing: serviceWriting,
  administration: serviceWriting,
  "business writing": serviceWriting,
  tutoring: serviceWriting,
  cleaning: heroWorkspace,
  delivery: teamCollaboration,
  beauty: avatarTariro,
  digital: serviceWeb,
  practical: servicePlumbing,
  professional: serviceWriting,
};

export function getServicePhoto(category?: string | null, imageUrl?: string | null): string {
  if (imageUrl && imageUrl.trim().length > 0) {
    return imageUrl;
  }
  const key = (category || "").trim().toLowerCase();
  if (CATEGORY_PHOTOS[key]) {
    return CATEGORY_PHOTOS[key];
  }
  if (key.includes("design") || key.includes("brand") || key.includes("ui")) return serviceDesign;
  if (key.includes("web") || key.includes("soft") || key.includes("python") || key.includes("code")) return serviceWeb;
  if (key.includes("market") || key.includes("social")) return serviceMarketing;
  if (key.includes("photo")) return servicePhoto;
  if (key.includes("plumb") || key.includes("mech")) return servicePlumbing;
  if (key.includes("video")) return serviceVideo;
  if (key.includes("account") || key.includes("book") || key.includes("biz") || key.includes("fin")) return serviceBusiness;
  if (key.includes("electr") || key.includes("weld") || key.includes("carp") || key.includes("const")) return serviceConstruction;
  if (key.includes("writ") || key.includes("admin") || key.includes("comm")) return serviceWriting;
  return dashboardWorkspace;
}

export function getCoursePhoto(slug: string, category: string): string {
  const s = slug.toLowerCase();
  if (s.includes("graphic") || s.includes("brand") || s.includes("ui-ux")) return serviceDesign;
  if (s.includes("web") || s.includes("software") || s.includes("python") || s.includes("ai-tools")) return serviceWeb;
  if (s.includes("data")) return serviceBusiness;
  if (s.includes("marketing") || s.includes("social")) return serviceMarketing;
  if (s.includes("video")) return serviceVideo;
  if (s.includes("photo")) return servicePhoto;
  if (s.includes("plumb") || s.includes("auto")) return servicePlumbing;
  if (s.includes("electric") || s.includes("weld") || s.includes("carpent")) return serviceConstruction;
  if (s.includes("bookkeep") || s.includes("account") || s.includes("entrepreneur") || s.includes("financ") || s.includes("sales") || s.includes("project") || s.includes("business-man")) {
    return serviceBusiness;
  }
  if (s.includes("writing") || s.includes("admin") || s.includes("office") || s.includes("comm") || s.includes("leader")) {
    return serviceWriting;
  }
  return getServicePhoto(category);
}

export function getCandidateAvatar(id?: string | null): string {
  switch (id) {
    case "cand-tariro":
      return AVATAR_PHOTOS.tariro;
    case "cand-kudzai":
      return AVATAR_PHOTOS.kudzai;
    case "cand-chipo":
      return AVATAR_PHOTOS.chipo;
    case "cand-tatenda":
      return AVATAR_PHOTOS.tatenda;
    case "cand-rumbidzai":
      return AVATAR_PHOTOS.rumbidzai;
    case "cand-blessing":
      return AVATAR_PHOTOS.blessing;
    case "cand-tendai":
      return AVATAR_PHOTOS.kudzai;
    case "me-user":
    default:
      return AVATAR_PHOTOS.nyasha;
  }
}
