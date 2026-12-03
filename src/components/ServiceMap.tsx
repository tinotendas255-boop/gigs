import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Key } from "lucide-react";
import { ZIM_CITIES, getCity } from "@/lib/cities";

interface ServicePoint {
  id: string;
  title: string;
  price: number;
  city?: string | null;
  lat?: number | null;
  lng?: number | null;
}

interface Props {
  services: ServicePoint[];
  height?: number;
}

export const ServiceMap = ({ services, height = 420 }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [token, setToken] = useState<string>(
    () => import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN || localStorage.getItem("mapbox_token") || ""
  );
  const [tokenInput, setTokenInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !ref.current) return;
    let mapInstance: any;
    let cancelled = false;
    (async () => {
      try {
        const mapboxgl = (await import("mapbox-gl")).default;
        await import("mapbox-gl/dist/mapbox-gl.css");
        if (cancelled) return;
        mapboxgl.accessToken = token;
        mapInstance = new mapboxgl.Map({
          container: ref.current!,
          style: "mapbox://styles/mapbox/light-v11",
          center: [29.8, -19.0],
          zoom: 5.2,
        });
        mapInstance.addControl(new mapboxgl.NavigationControl(), "top-right");

        const points = services
          .map((s) => {
            if (s.lat && s.lng) return { ...s, lat: s.lat, lng: s.lng };
            const c = getCity(s.city);
            if (c) return { ...s, lat: c.lat, lng: c.lng };
            return null;
          })
          .filter(Boolean) as Array<ServicePoint & { lat: number; lng: number }>;

        points.forEach((p) => {
          const el = document.createElement("div");
          el.className = "flex h-8 min-w-8 items-center justify-center rounded-full border-2 border-white bg-primary px-2 text-xs font-bold text-navy shadow-md cursor-pointer";
          el.textContent = `$${Math.round(p.price)}`;
          new mapboxgl.Marker(el)
            .setLngLat([p.lng, p.lat])
            .setPopup(new mapboxgl.Popup({ offset: 18 }).setHTML(
              `<div style="font-family:inherit"><strong>${p.title}</strong><br/><span style="color:#666;font-size:12px">${p.city ?? ""} · $${p.price}</span></div>`
            ))
            .addTo(mapInstance);
        });

        if (points.length) {
          const bounds = new mapboxgl.LngLatBounds();
          points.forEach((p) => bounds.extend([p.lng, p.lat]));
          mapInstance.fitBounds(bounds, { padding: 60, maxZoom: 11 });
        }
      } catch (e: any) {
        setError(e?.message ?? "Failed to load map");
      }
    })();
    return () => { cancelled = true; mapInstance?.remove?.(); };
  }, [token, services]);

  if (!token) {
    return (
      <Card className="p-6" style={{ minHeight: height }}>
        <div className="flex flex-col items-center justify-center text-center" style={{ minHeight: height - 48 }}>
          <Key className="mb-3 h-10 w-10 text-muted-foreground" />
          <h3 className="font-display text-lg font-semibold text-navy">Map needs a Mapbox token</h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Get a free public token at{" "}
            <a href="https://mapbox.com/" target="_blank" rel="noopener" className="underline">mapbox.com</a>{" "}
            and paste it here. We'll save it in your browser.
          </p>
          <div className="mt-4 flex w-full max-w-sm gap-2">
            <Input
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="pk.eyJ..."
            />
            <Button
              onClick={() => { localStorage.setItem("mapbox_token", tokenInput); setToken(tokenInput); }}
              className="bg-gradient-mint text-navy"
            >
              Save
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
            {ZIM_CITIES.slice(0, 6).map((c) => (
              <span key={c.name} className="flex items-center gap-1 rounded-full bg-muted px-2 py-1">
                <MapPin className="h-3 w-3" /> {c.name}
              </span>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden" style={{ height }}>
      {error && <div className="bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
      <div ref={ref} style={{ height: error ? height - 40 : height }} />
    </Card>
  );
};
