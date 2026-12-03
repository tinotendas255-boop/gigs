import { useEffect, useRef, useState, FormEvent } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Upload, Loader2, ExternalLink } from "lucide-react";

interface Item {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  link_url: string | null;
}

export const PortfolioManager = ({ userId }: { userId: string }) => {
  const [items, setItems] = useState<Item[]>([]);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    const { data } = await supabase
      .from("portfolio_items")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    setItems(data ?? []);
  };

  useEffect(() => { load(); }, [userId]);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5MB");
    if (!file.type.startsWith("image/")) return toast.error("Pick an image");
    setUploading(true);
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${userId}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("portfolio").upload(path, file);
    if (error) { setUploading(false); return toast.error(error.message); }
    const { data: { publicUrl } } = supabase.storage.from("portfolio").getPublicUrl(path);
    setImageUrl(publicUrl);
    setUploading(false);
  };

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      user_id: userId,
      title: String(fd.get("title") ?? "").slice(0, 120),
      description: String(fd.get("description") ?? "").slice(0, 1000) || null,
      link_url: String(fd.get("link_url") ?? "") || null,
      image_url: imageUrl || null,
    };
    if (!payload.title) return toast.error("Title required");
    const { error } = await supabase.from("portfolio_items").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Sample added");
    setOpen(false); setImageUrl(""); load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this sample?")) return;
    const { error } = await supabase.from("portfolio_items").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg font-semibold text-navy">Portfolio samples</h3>
          <p className="text-xs text-muted-foreground">Show off your past work</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setImageUrl(""); }}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-mint text-navy"><Plus className="mr-1 h-4 w-4" /> Add</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add work sample</DialogTitle></DialogHeader>
            <form onSubmit={save} className="space-y-3">
              <div><Label>Title</Label><Input name="title" required maxLength={120} /></div>
              <div><Label>Description</Label><Textarea name="description" rows={3} maxLength={1000} /></div>
              <div><Label>Link (optional)</Label><Input name="link_url" type="url" placeholder="https://..." /></div>
              <div>
                <Label>Image</Label>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
                <div className="mt-1 flex items-center gap-3">
                  <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                    {uploading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Upload className="mr-1 h-4 w-4" />}
                    {imageUrl ? "Replace" : "Upload"}
                  </Button>
                  {imageUrl && <img src={imageUrl} alt="preview" className="h-12 w-12 rounded object-cover" />}
                </div>
              </div>
              <Button type="submit" className="w-full bg-gradient-mint text-navy">Save sample</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-muted/30 p-8 text-center text-sm text-muted-foreground">
          No samples yet. Add photos of your work to win more clients.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {items.map((it) => (
            <div key={it.id} className="group relative overflow-hidden rounded-lg border bg-card">
              {it.image_url ? (
                <img src={it.image_url} alt={it.title} className="h-32 w-full object-cover" />
              ) : (
                <div className="flex h-32 items-center justify-center bg-muted text-xs text-muted-foreground">No image</div>
              )}
              <div className="p-3">
                <p className="line-clamp-1 text-sm font-semibold text-navy">{it.title}</p>
                {it.description && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{it.description}</p>}
                {it.link_url && (
                  <a href={it.link_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline">
                    Link <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <button onClick={() => remove(it.id)} className="absolute right-2 top-2 rounded-full bg-background/90 p-1.5 opacity-0 shadow-sm transition group-hover:opacity-100">
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
