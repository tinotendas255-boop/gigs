import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ServiceMap } from "./ServiceMap";
import { supabase } from "@/integrations/supabase/client";
import { ZIM_CITIES, getCity } from "@/lib/cities";
import { MapPin, Loader2 } from "lucide-react";

const distKm = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};

export const NearbyWorkersMap = () => {
  const [services, setServices] = useState<any[]>([]);
  const [origin, setOrigin] = useState<{ lat: number; lng: number; label: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [city, setCity] = useState<string>("");

  useEffect(() => {
    supabase.from("services")
      .select("id,title,price,city,lat,lng")
      .eq("is_active", true)
      .limit(200)
      .then(({ data }) => setServices(data ?? []));
  }, []);

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setOrigin({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: "You" });
        setLoading(false);
      },
      () => setLoading(false),
      { timeout: 8000 }
    );
  };

  const pickCity = (name: string) => {
    setCity(name);
    const c = getCity(name);
    if (c) setOrigin({ lat: c.lat, lng: c.lng, label: name });
  };

  const filtered = origin
    ? services
        .map((s) => {
          const lat = s.lat ?? getCity(s.city)?.lat;
          const lng = s.lng ?? getCity(s.city)?.lng;
          if (!lat || !lng) return null;
          return { ...s, lat, lng, _d: distKm(origin, { lat, lng }) };
        })
        .filter(Boolean)
        .sort((a: any, b: any) => a._d - b._d)
        .slice(0, 50)
    : services;

  return (
    <Card className="p-4 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-navy flex items-center gap-2">
            <MapPin className="h-5 w-5 text-forest" /> Workers near you
          </h3>
          <p className="text-xs text-muted-foreground">{filtered.length} listing{filtered.length === 1 ? "" : "s"} {origin ? `near ${origin.label}` : "across Zimbabwe"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={useMyLocation} disabled={loading}>
            {loading ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <MapPin className="mr-1 h-3.5 w-3.5" />}
            Use my location
          </Button>
          <select
            value={city}
            onChange={(e) => pickCity(e.target.value)}
            className="rounded-md border bg-background px-3 py-1.5 text-sm"
          >
            <option value="">Pick a city</option>
            {ZIM_CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </div>
      </div>
      <ServiceMap services={filtered as any} height={420} />
    </Card>
  );
};
