import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { ExternalLink } from "lucide-react";

interface Item {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  link_url: string | null;
}

export const PortfolioGallery = ({ userId }: { userId: string }) => {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    supabase.from("portfolio_items").select("*").eq("user_id", userId).order("created_at", { ascending: false })
      .then(({ data }) => setItems(data ?? []));
  }, [userId]);

  if (items.length === 0) return null;

  return (
    <section className="container py-10">
      <h2 className="mb-6 font-display text-2xl font-bold text-navy">Portfolio ({items.length})</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <Card key={it.id} className="overflow-hidden transition hover:shadow-card">
            {it.image_url && <img src={it.image_url} alt={it.title} className="h-48 w-full object-cover" />}
            <div className="p-4">
              <h3 className="font-display font-semibold text-navy">{it.title}</h3>
              {it.description && <p className="mt-1 text-sm text-muted-foreground">{it.description}</p>}
              {it.link_url && (
                <a href={it.link_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline">
                  View project <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
};
