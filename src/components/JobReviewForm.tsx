import { useEffect, useState, FormEvent } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "./StarRating";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Star } from "lucide-react";

interface Props {
  jobId: string;
  sellerId: string;
  buyerId: string;
  currentUserId: string;
  onSubmitted?: () => void;
}

export const JobReviewForm = ({ jobId, sellerId, buyerId, currentUserId, onSubmitted }: Props) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [exists, setExists] = useState<any>(null);

  useEffect(() => {
    supabase.from("reviews")
      .select("*")
      .eq("job_request_id", jobId)
      .eq("reviewer_id", currentUserId)
      .maybeSingle()
      .then(({ data }) => setExists(data));
  }, [jobId, currentUserId]);

  if (currentUserId !== buyerId) return null;
  if (exists) {
    return (
      <Card className="p-6">
        <h3 className="font-display text-lg font-semibold text-navy flex items-center gap-2">
          <Star className="h-5 w-5 text-primary" /> Your rating
        </h3>
        <div className="mt-2 flex items-center gap-2">
          <StarRating value={exists.rating} />
          <span className="text-sm text-muted-foreground">{exists.rating}/5</span>
        </div>
        {exists.comment && <p className="mt-2 text-sm text-foreground/80">{exists.comment}</p>}
      </Card>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from("reviews").insert({
      job_request_id: jobId,
      seller_id: sellerId,
      reviewer_id: currentUserId,
      rating,
      comment: comment.trim() || null,
    } as any);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Thanks for your rating!");
    onSubmitted?.();
    const { data } = await supabase.from("reviews").select("*").eq("job_request_id", jobId).eq("reviewer_id", currentUserId).maybeSingle();
    setExists(data);
  };

  return (
    <Card className="p-6">
      <h3 className="font-display text-lg font-semibold text-navy flex items-center gap-2">
        <Star className="h-5 w-5 text-primary" /> Rate this worker
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">How was the job? Your rating helps others.</p>
      <form onSubmit={submit} className="mt-3 space-y-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">Rating:</span>
          <StarRating value={rating} onChange={setRating} size={22} />
        </div>
        <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Optional — what worked, what didn't?" rows={3} maxLength={1000} />
        <Button type="submit" disabled={busy} className="w-full bg-gradient-mint text-navy">Post rating</Button>
      </form>
    </Card>
  );
};
