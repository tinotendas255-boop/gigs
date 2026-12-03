import {
  Code2, Palette, PenLine, Megaphone, Video, Briefcase,
  Sprout, Shovel, TreePine, Sparkles, Truck, HardHat,
  Home, Car, Camera, Music, GraduationCap, Wrench,
  Scissors, ChefHat, Dumbbell, Stethoscope, Plug, Paintbrush,
  Hammer, ShoppingBag, Calendar, Dog,
} from "lucide-react";

export type WorkerType = "skilled" | "unskilled";

export interface Category {
  slug: string;
  name: string;
  workerType: WorkerType;
  icon: any;
  description: string;
}

export const CATEGORIES: Category[] = [
  // Skilled
  { slug: "design", name: "Design & Graphics", workerType: "skilled", icon: Palette, description: "Logos, branding, UI" },
  { slug: "development", name: "Web & Development", workerType: "skilled", icon: Code2, description: "Websites, apps, tech" },
  { slug: "writing", name: "Writing & Translation", workerType: "skilled", icon: PenLine, description: "Articles, copy, Shona" },
  { slug: "marketing", name: "Marketing & Social", workerType: "skilled", icon: Megaphone, description: "Ads, growth, SEO" },
  { slug: "video", name: "Video & Animation", workerType: "skilled", icon: Video, description: "Editing, motion, intros" },
  { slug: "business", name: "Business & Admin", workerType: "skilled", icon: Briefcase, description: "Plans, virtual asst." },
  { slug: "real-estate", name: "Real Estate", workerType: "skilled", icon: Home, description: "Houses, land, rentals" },
  { slug: "car-dealers", name: "Car Dealers", workerType: "skilled", icon: Car, description: "Buy & sell vehicles" },
  { slug: "photography", name: "Photography", workerType: "skilled", icon: Camera, description: "Events, studio, drone" },
  { slug: "music-audio", name: "Music & Audio", workerType: "skilled", icon: Music, description: "Beats, mixing, DJs" },
  { slug: "tutoring", name: "Tutoring & Lessons", workerType: "skilled", icon: GraduationCap, description: "Maths, English, music" },
  { slug: "beauty", name: "Beauty & Hair", workerType: "skilled", icon: Scissors, description: "Salons, makeup, braids" },
  { slug: "catering", name: "Catering & Chefs", workerType: "skilled", icon: ChefHat, description: "Events, meals, cakes" },
  { slug: "fitness", name: "Fitness & Wellness", workerType: "skilled", icon: Dumbbell, description: "Trainers, yoga, coaching" },
  { slug: "health", name: "Health & Care", workerType: "skilled", icon: Stethoscope, description: "Nurses, elderly care" },
  { slug: "events", name: "Event Planning", workerType: "skilled", icon: Calendar, description: "Weddings, parties, decor" },
  // Unskilled
  { slug: "gardening", name: "Gardening", workerType: "unskilled", icon: Sprout, description: "Lawns, planting, weeding" },
  { slug: "digging", name: "Digging", workerType: "unskilled", icon: Shovel, description: "Trenches, holes, foundations" },
  { slug: "tree-cutting", name: "Tree Cutting", workerType: "unskilled", icon: TreePine, description: "Felling, pruning, removal" },
  { slug: "cleaning", name: "Cleaning", workerType: "unskilled", icon: Sparkles, description: "Homes, offices, post-build" },
  { slug: "moving", name: "Moving", workerType: "unskilled", icon: Truck, description: "Loading, hauling, relocation" },
  { slug: "construction", name: "Construction", workerType: "unskilled", icon: HardHat, description: "Bricklaying, builders' aid" },
  { slug: "plumbing", name: "Plumbing", workerType: "unskilled", icon: Wrench, description: "Pipes, taps, leaks" },
  { slug: "electrical", name: "Electrical", workerType: "unskilled", icon: Plug, description: "Wiring, sockets, repairs" },
  { slug: "painting", name: "Painting", workerType: "unskilled", icon: Paintbrush, description: "Interior & exterior" },
  { slug: "carpentry", name: "Carpentry", workerType: "unskilled", icon: Hammer, description: "Furniture, doors, fittings" },
  { slug: "errands", name: "Errands & Delivery", workerType: "unskilled", icon: ShoppingBag, description: "Shopping, drop-offs" },
  { slug: "pet-care", name: "Pet Care", workerType: "unskilled", icon: Dog, description: "Walking, grooming, sitting" },
];

export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const SKILLED_CATEGORIES = CATEGORIES.filter((c) => c.workerType === "skilled");
export const UNSKILLED_CATEGORIES = CATEGORIES.filter((c) => c.workerType === "unskilled");
