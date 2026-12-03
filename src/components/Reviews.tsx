import { useEffect, useState, FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarRating } from "./StarRating";
import { toast } from "sonner";

interface Props {
  serviceId: string;
  sellerId: string;
}

export const Reviews = ({ serviceId, sellerId }: Props) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Map<string, any>>(new Map());
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("service_id", serviceId)
      .order("created_at", { ascending: false });
    setReviews(data ?? []);
    const ids = [...new Set((data ?? []).map((r) => r.reviewer_id))];
    if (ids.length) {
      const { data: profs } = await supabase
        .from("profiles")
        .select("user_id,full_name,avatar_url")
        .in("user_id", ids);
      setProfiles(new Map((profs ?? []).map((p: any) => [p.user_id, p])));
    }
  };

  useEffect(() => { load(); }, [serviceId]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return toast.error("Sign in to leave a review");
    if (user.id === sellerId) return toast.error("You can't review your own service");
    setSubmitting(true);
    const { error } = await supabase.from("reviews").insert({
      service_id: serviceId,
      seller_id: sellerId,
      reviewer_id: user.id,
      rating,
      comment: comment.trim() || null,
    });
    setSubmitting(false);
    if (error) return toast.error(error.message);
    toast.success("Review posted!");
    setComment("");
    setRating(5);
    load();
  };

  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const alreadyReviewed = user && reviews.some((r) => r.reviewer_id === user.id);

  return (
    <Card className="mt-6 p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold text-navy">Reviews</h2>
        {reviews.length > 0 && (
          <div className="flex items-center gap-2">
            <StarRating value={Math.round(avg)} />
            <span className="text-sm text-muted-foreground">{avg.toFixed(1)} ({reviews.length})</span>
          </div>
        )}
      </div>

      {user && user.id !== sellerId && !alreadyReviewed && (
        <form onSubmit={submit} className="mt-4 rounded-lg border bg-muted/30 p-4">
          <div className="mb-2 flex items-center gap-3">
            <span className="text-sm font-medium">Your rating:</span>
            <StarRating value={rating} onChange={setRating} size={22} />
          </div>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience..."
            rows={3}
            maxLength={1000}
          />
          <Button type="submit" disabled={submitting} className="mt-3 bg-gradient-mint text-navy">
            Post review
          </Button>
        </form>
      )}

      <div className="mt-6 space-y-4">
        {reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">No reviews yet. Be the first!</p>
        ) : reviews.map((r) => {
          const p = profiles.get(r.reviewer_id);
          return (
            <div key={r.id} className="border-b pb-4 last:border-0">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={p?.avatar_url ?? undefined} />
                  <AvatarFallback className="bg-gradient-mint text-navy text-xs">
                    {p?.full_name?.[0]?.toUpperCase() ?? "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{p?.full_name ?? "Anonymous"}</p>
                  <StarRating value={r.rating} size={14} />
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(r.created_at).toLocaleDateString()}
                </span>
              </div>
              {r.comment && <p className="mt-2 text-sm text-foreground/80">{r.comment}</p>}
            </div>
          );
        })}
      </div>
    </Card>
  );
};
