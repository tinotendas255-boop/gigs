import { useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Upload, Loader2 } from "lucide-react";

interface Props {
  userId: string;
  currentUrl?: string | null;
  fallback?: string;
  onUploaded: (url: string) => void;
}

export const AvatarUpload = ({ userId, currentUrl, fallback, onUploaded }: Props) => {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5MB");
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    setBusy(true);
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${userId}/avatar-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) { setBusy(false); return toast.error(error.message); }
    const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(path);
    onUploaded(publicUrl);
    setBusy(false);
    toast.success("Photo uploaded");
  };

  return (
    <div className="flex items-center gap-4">
      <Avatar className="h-20 w-20">
        <AvatarImage src={currentUrl ?? undefined} />
        <AvatarFallback className="bg-gradient-mint text-navy text-lg">{fallback?.[0] ?? "?"}</AvatarFallback>
      </Avatar>
      <div>
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={onFile} />
        <Button type="button" variant="outline" size="sm" onClick={() => ref.current?.click()} disabled={busy}>
          {busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Upload className="mr-1 h-4 w-4" />}
          {currentUrl ? "Change photo" : "Upload photo"}
        </Button>
        <p className="mt-1 text-xs text-muted-foreground">JPG/PNG, max 5MB</p>
      </div>
    </div>
  );
};
