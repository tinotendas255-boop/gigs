import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin } from "lucide-react";
import { getCategory } from "@/lib/categories";
import { getServicePhoto } from "@/lib/realPhotos";

export interface ServiceCardData {
  id: string;
  title: string;
  price: number;
  category: string;
  worker_type: "skilled" | "unskilled";
  location: string | null;
  image_url: string | null;
  profiles?: { full_name: string; avatar_url: string | null } | null;
}

export const ServiceCard = ({ s }: { s: ServiceCardData }) => {
  const cat = getCategory(s.category);
  const fallbackInitial = (s.profiles?.full_name ?? "S").slice(0, 1).toUpperCase();
  const cardPhoto = getServicePhoto(s.category, s.image_url);
  return (
    <Link to={`/service/${s.id}`} className="group block h-full">
      <Card className="flex h-full flex-col overflow-hidden border-border/60 bg-gradient-card transition-smooth hover:-translate-y-0.5 hover:shadow-card">
        <div className="h-[150px] w-full shrink-0 overflow-hidden bg-muted sm:h-44">
          <img
            src={cardPhoto}
            alt={s.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const fallback = getServicePhoto(s.category);
              if (e.currentTarget.src !== fallback) {
                e.currentTarget.src = fallback;
              }
            }}
            className="h-full w-full object-cover transition-smooth group-hover:scale-105"
          />
        </div>
        <div className="flex flex-1 flex-col justify-between p-3.5">
          <div>
            <p className="text-[11px] font-medium text-muted-foreground">
              {cat?.name ?? s.category} · {s.worker_type === "skilled" ? "Pro" : "Hands-on"}
            </p>
            <h3 className="mt-1 line-clamp-2 font-display text-sm font-semibold leading-snug text-foreground transition-smooth group-hover:text-forest sm:text-base">
              {s.title}
            </h3>
          </div>
          <div className="mt-3">
            <div className="flex items-center gap-1.5">
              <Avatar className="h-5 w-5 border border-border/60">
                <AvatarImage
                  src={s.profiles?.avatar_url ?? undefined}
                  alt={s.profiles?.full_name ?? "Seller"}
                  className="object-cover object-top"
                />
                <AvatarFallback className="text-[9px]">{fallbackInitial}</AvatarFallback>
              </Avatar>
              <p className="line-clamp-1 text-xs text-muted-foreground">
                {s.profiles?.full_name ?? "Seller"}
              </p>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
              {s.location ? (
                <span className="line-clamp-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 shrink-0" /> {s.location}
                </span>
              ) : (
                <span />
              )}
              <p className="shrink-0 font-display text-base font-bold tabular-nums text-forest sm:text-lg">
                ${Number(s.price).toFixed(0)}
              </p>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
};
