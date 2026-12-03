import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Check, Clock, Trophy, Hammer, PackageCheck, XCircle } from "lucide-react";

const STAGES = [
  { key: "open", label: "Open for bids", icon: Clock },
  { key: "awarded", label: "Bid accepted", icon: Trophy },
  { key: "in_progress", label: "In progress", icon: Hammer },
  { key: "completed", label: "Completed", icon: PackageCheck },
] as const;

interface Props {
  job: { id: string; status: string; buyer_id: string };
  isBuyer: boolean;
  isWinningSeller: boolean;
  onChange: () => void;
}

export const JobStatusTracker = ({ job, isBuyer, isWinningSeller, onChange }: Props) => {
  if (job.status === "cancelled") {
    return (
      <Card className="border-destructive/40 bg-destructive/5 p-4">
        <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" /> Cancelled</Badge>
      </Card>
    );
  }

  const currentIdx = STAGES.findIndex((s) => s.key === job.status);
  const setStatus = async (status: string) => {
    const { error } = await supabase.from("job_requests").update({ status }).eq("id", job.id);
    if (error) return toast.error(error.message);
    toast.success(`Marked as ${status.replace("_", " ")}`);
    onChange();
  };

  return (
    <Card className="p-5">
      <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">Job status</h3>
      <ol className="space-y-3">
        {STAGES.map((s, i) => {
          const Icon = s.icon;
          const done = i <= currentIdx;
          const active = i === currentIdx;
          return (
            <li key={s.key} className="flex items-center gap-3">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${done ? "bg-gradient-mint text-navy shadow-glow" : "bg-muted text-muted-foreground"}`}>
                {done && i < currentIdx ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </div>
              <span className={`flex-1 text-sm ${active ? "font-semibold text-navy" : done ? "text-foreground" : "text-muted-foreground"}`}>
                {s.label}
              </span>
              {active && <Badge variant="secondary" className="text-xs">Now</Badge>}
            </li>
          );
        })}
      </ol>

      <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
        {job.status === "awarded" && isWinningSeller && (
          <Button size="sm" className="bg-gradient-mint text-navy" onClick={() => setStatus("in_progress")}>
            Start work
          </Button>
        )}
        {job.status === "in_progress" && isWinningSeller && (
          <Button size="sm" className="bg-gradient-mint text-navy" onClick={() => setStatus("completed")}>
            Mark delivered
          </Button>
        )}
        {(job.status === "open" || job.status === "awarded") && isBuyer && (
          <Button size="sm" variant="outline" onClick={() => { if (confirm("Cancel this job?")) setStatus("cancelled"); }}>
            Cancel job
          </Button>
        )}
        {job.status === "completed" && isBuyer && (
          <Badge className="bg-primary text-navy">Job complete — leave a review below</Badge>
        )}
      </div>
    </Card>
  );
};
