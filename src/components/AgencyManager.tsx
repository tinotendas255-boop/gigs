import { useEffect, useState, FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ZIM_CITIES } from "@/lib/cities";
import { toast } from "sonner";
import { Building2, Loader2 } from "lucide-react";

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").slice(0, 50) +
  "-" + Math.random().toString(36).slice(2, 6);

export const AgencyManager = ({ userId }: { userId: string }) => {
  const [agency, setAgency] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("agencies").select("*").eq("owner_id", userId).maybeSingle();
    setAgency(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [userId]);

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    if (name.length < 3) { setSaving(false); return toast.error("Name too short"); }
    const payload = {
      name,
      description: String(fd.get("description") ?? "") || null,
      city: String(fd.get("city") ?? "") || null,
      website: String(fd.get("website") ?? "") || null,
      phone: String(fd.get("phone") ?? "") || null,
    };
    if (agency) {
      const { error } = await supabase.from("agencies").update(payload).eq("id", agency.id);
      if (error) { setSaving(false); return toast.error(error.message); }
      toast.success("Agency updated");
    } else {
      const { error } = await supabase.from("agencies").insert({ ...payload, owner_id: userId, slug: slugify(name) });
      if (error) { setSaving(false); return toast.error(error.message); }
      toast.success("Agency created!");
    }
    setSaving(false);
    load();
  };

  if (loading) return <Card className="h-40 animate-pulse" />;

  return (
    <Card className="p-5 md:p-6">
      <div className="mb-4 flex items-center gap-2">
        <Building2 className="h-5 w-5 text-primary" />
        <h2 className="font-display text-lg font-semibold text-navy">{agency ? "Your agency" : "Create an agency"}</h2>
      </div>
      <p className="mb-5 text-sm text-muted-foreground">
        Group your team under one brand, share clients, and grow your hustle together.
      </p>
      <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
        <div><Label>Agency name</Label><Input name="name" defaultValue={agency?.name ?? ""} required maxLength={60} /></div>
        <div><Label>City</Label>
          <Select name="city" defaultValue={agency?.city ?? undefined}>
            <SelectTrigger><SelectValue placeholder="Pick city" /></SelectTrigger>
            <SelectContent>
              {ZIM_CITIES.map((c) => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div><Label>Phone</Label><Input name="phone" defaultValue={agency?.phone ?? ""} placeholder="0772 000 000" /></div>
        <div><Label>Website</Label><Input name="website" defaultValue={agency?.website ?? ""} placeholder="https://..." /></div>
        <div className="md:col-span-2"><Label>Description</Label>
          <Textarea name="description" rows={3} defaultValue={agency?.description ?? ""} placeholder="What does your agency do?" />
        </div>
        <div className="md:col-span-2">
          <Button type="submit" disabled={saving} className="bg-gradient-mint text-navy">
            {saving && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
            {agency ? "Save agency" : "Create agency"}
          </Button>
        </div>
      </form>
    </Card>
  );
};
