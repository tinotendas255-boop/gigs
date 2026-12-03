import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ServiceCard, ServiceCardData } from "@/components/ServiceCard";
import { ServiceMap } from "@/components/ServiceMap";
import { CATEGORIES, SKILLED_CATEGORIES, UNSKILLED_CATEGORIES } from "@/lib/categories";
import { ZIM_CITIES } from "@/lib/cities";
import { supabase } from "@/integrations/supabase/client";
import { useEcosystem } from "@/lib/ecosystemStore";
import { Search, X, Map as MapIcon, LayoutGrid } from "lucide-react";

import { getCandidateAvatar, getServicePhoto } from "@/lib/realPhotos";

const Browse = () => {
  const [params, setParams] = useSearchParams();
  const { state } = useEcosystem();
  const q = params.get("q") ?? "";
  const type = params.get("type") ?? "";
  const category = params.get("category") ?? "";
  const city = params.get("city") ?? "";
  const view = params.get("view") ?? "grid";
  const [search, setSearch] = useState(q);
  const [dbItems, setDbItems] = useState<ServiceCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearch(q);
  }, [q]);

  useEffect(() => {
    setLoading(true);
    let query = supabase
      .from("services")
      .select("id,title,price,category,worker_type,location,city,lat,lng,image_url,seller_id")
      .eq("is_active", true)
      .order("created_at", { ascending: false });
    if (type) query = query.eq("worker_type", type);
    if (category) query = query.eq("category", category);
    if (city) query = query.eq("city", city);
    if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
    query.then(async ({ data }) => {
      if (!data?.length) {
        setDbItems([]);
        setLoading(false);
        return;
      }
      const ids = [...new Set(data.map((d) => d.seller_id))];
      const { data: profs } = await supabase
        .from("profiles")
        .select("user_id,full_name,avatar_url")
        .in("user_id", ids);
      const map = new Map((profs ?? []).map((p) => [p.user_id, p]));
      setDbItems(
        data.map((d) => ({
          ...d,
          worker_type: (d.worker_type === "unskilled" ? "unskilled" : "skilled") as
            | "skilled"
            | "unskilled",
          profiles: map.get(d.seller_id) ?? null,
        }))
      );
      setLoading(false);
    });
  }, [q, type, category, city]);

  const items = useMemo(() => {
    if (dbItems.length > 0) return dbItems;
    return state.marketplaceServices
      .filter((s) => {
        if (type && s.worker_type !== type) return false;
        if (category && s.category !== category) return false;
        if (city && s.city !== city) return false;
        if (q) {
          const ql = q.toLowerCase();
          if (
            !s.title.toLowerCase().includes(ql) &&
            !s.description.toLowerCase().includes(ql) &&
            !s.category.toLowerCase().includes(ql)
          ) {
            return false;
          }
        }
        return true;
      })
      .map((s) => {
        const matchedCand =
          s.seller_id === state.myPassport.id
            ? state.myPassport
            : state.candidates.find((c) => c.id === s.seller_id);
        return {
          ...s,
          image_url: s.image_url || getServicePhoto(s.category),
          profiles: {
            full_name: s.sellerName,
            avatar_url: matchedCand?.avatarUrl || getCandidateAvatar(s.seller_id),
          },
        };
      });
  }, [dbItems, state.marketplaceServices, state.myPassport, state.candidates, type, category, city, q]);

  const setParam = (k: string, v: string | null) => {
    const np = new URLSearchParams(params);
    if (v) np.set(k, v);
    else np.delete(k);
    setParams(np);
  };

  const visibleCats =
    type === "skilled" ? SKILLED_CATEGORIES : type === "unskilled" ? UNSKILLED_CATEGORIES : CATEGORIES;

  return (
    <Layout>
      <div className="container py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-navy">Browse freelance services</h1>
            <p className="text-muted-foreground">
              {items.length} result{items.length === 1 ? "" : "s"} across Zimbabwe
            </p>
          </div>
          <div className="flex gap-1 rounded-lg border p-1">
            <Button size="sm" variant={view === "grid" ? "default" : "ghost"} onClick={() => setParam("view", null)}>
              <LayoutGrid className="mr-1 h-4 w-4" /> Grid
            </Button>
            <Button size="sm" variant={view === "map" ? "default" : "ghost"} onClick={() => setParam("view", "map")}>
              <MapIcon className="mr-1 h-4 w-4" /> Map
            </Button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setParam("q", search || null);
          }}
          className="mb-4 flex flex-col gap-2 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search services..." className="pl-9" />
          </div>
          <div className="flex gap-2">
            <Select value={city || "all"} onValueChange={(v) => setParam("city", v === "all" ? null : v)}>
              <SelectTrigger className="flex-1 sm:w-40"><SelectValue placeholder="City" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All cities</SelectItem>
                {ZIM_CITIES.map((c) => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button type="submit" className="bg-gradient-mint text-navy">Search</Button>
          </div>
        </form>

        <div className="mb-6 flex flex-wrap gap-2">
          <Button variant={!type ? "default" : "outline"} size="sm" onClick={() => setParam("type", null)}>All</Button>
          <Button variant={type === "skilled" ? "default" : "outline"} size="sm" onClick={() => setParam("type", "skilled")}>Skilled</Button>
          <Button variant={type === "unskilled" ? "default" : "outline"} size="sm" onClick={() => setParam("type", "unskilled")}>Unskilled</Button>
          <span className="mx-2 self-center text-muted-foreground">|</span>
          {visibleCats.map((c) => (
            <Button
              key={c.slug}
              size="sm"
              variant={category === c.slug ? "default" : "outline"}
              onClick={() => setParam("category", category === c.slug ? null : c.slug)}
            >
              <c.icon className="mr-1 h-3 w-3" /> {c.name}
            </Button>
          ))}
          {(type || category || q || city) && (
            <Button variant="ghost" size="sm" onClick={() => setParams(new URLSearchParams())}>
              <X className="mr-1 h-3 w-3" /> Clear
            </Button>
          )}
        </div>

        {view === "map" ? (
          <ServiceMap services={items} height={560} />
        ) : loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="h-60 animate-pulse bg-muted/40" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <Card className="border-dashed bg-muted/30 p-12 text-center">
            <p className="text-muted-foreground">No services match your filters.</p>
            <Button asChild variant="link"><Link to="/browse">Clear filters</Link></Button>
          </Card>
        ) : (
          <div className="grid auto-rows-fr grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {items.map((s) => <ServiceCard key={s.id} s={s as ServiceCardData} />)}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Browse;
