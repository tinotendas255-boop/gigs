import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Copy, Users, Share2 } from "lucide-react";

export const ReferralCard = ({ userId }: { userId: string }) => {
  const [code, setCode] = useState<string>("");
  const [count, setCount] = useState(0);

  useEffect(() => {
    (async () => {
      const { data: p } = await supabase.from("profiles").select("referral_code").eq("user_id", userId).maybeSingle();
      setCode(p?.referral_code ?? "");
      const { count: c } = await supabase.from("referrals").select("*", { count: "exact", head: true }).eq("referrer_id", userId);
      setCount(c ?? 0);
    })();
  }, [userId]);

  const link = `${window.location.origin}/auth?mode=signup&ref=${code}`;
  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  };
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: "Join ZimHustle", text: "Hire and hustle in Zimbabwe", url: link }); } catch {}
    } else copy(link, "Link");
  };

  if (!code) return null;

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-mint text-navy shadow-glow">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold text-navy">Invite friends</h3>
          <p className="text-xs text-muted-foreground">{count} signed up using your code</p>
        </div>
      </div>
      <div className="space-y-3">
        <div>
          <p className="mb-1 text-xs font-medium text-muted-foreground">Your code</p>
          <div className="flex gap-2">
            <Input value={code} readOnly className="font-mono font-semibold" />
            <Button type="button" variant="outline" size="icon" onClick={() => copy(code, "Code")}><Copy className="h-4 w-4" /></Button>
          </div>
        </div>
        <div>
          <p className="mb-1 text-xs font-medium text-muted-foreground">Share link</p>
          <div className="flex gap-2">
            <Input value={link} readOnly className="text-xs" />
            <Button type="button" size="icon" className="bg-gradient-mint text-navy" onClick={share}><Share2 className="h-4 w-4" /></Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
