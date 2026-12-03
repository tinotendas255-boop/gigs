import { useEffect, useState, FormEvent } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { getCategory } from "@/lib/categories";
import { toast } from "sonner";
import { ArrowLeft, MapPin, Gavel, Check, X, Trophy, MessageCircle } from "lucide-react";
import { waLink } from "@/lib/whatsapp";
import { EcoCashDialog } from "@/components/EcoCashDialog";
import { JobReviewForm } from "@/components/JobReviewForm";
import { JobStatusTracker } from "@/components/JobStatusTracker";

const JobDetail = () => {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState<any>(null);
  const [bids, setBids] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Map<string, any>>(new Map());
  const [loading, setLoading] = useState(true);
  const [pay, setPay] = useState<{ open: boolean; bid: any | null }>({ open: false, bid: null });

  const load = async () => {
    if (!id) return;
    const { data: j } = await supabase.from("job_requests").select("*").eq("id", id).maybeSingle();
    setJob(j);
    const { data: b } = await supabase.from("bids").select("*").eq("job_request_id", id).order("amount", { ascending: true });
    setBids(b ?? []);
    const ids = [...new Set([(j?.buyer_id), ...(b ?? []).map((x) => x.bidder_id)].filter(Boolean))];
    if (ids.length) {
      const { data: ps } = await supabase.from("profiles").select("user_id,full_name,avatar_url,city").in("user_id", ids);
      setProfiles(new Map((ps ?? []).map((p: any) => [p.user_id, p])));
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  const placeBid = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return nav("/auth");
    const fd = new FormData(e.currentTarget);
    const { error } = await supabase.from("bids").insert({
      job_request_id: id!,
      bidder_id: user.id,
      amount: Number(fd.get("amount")),
      delivery_days: Number(fd.get("delivery_days")) || null,
      message: String(fd.get("message")) || null,
    });
    if (error) return toast.error(error.message);
    toast.success("Bid placed!");
    (e.target as HTMLFormElement).reset();
    load();
  };

  const acceptBid = async (bid: any) => {
    const { error } = await supabase.from("bids").update({ status: "accepted" }).eq("id", bid.id);
    if (error) return toast.error(error.message);
    await supabase.from("job_requests").update({ status: "awarded", awarded_bid_id: bid.id }).eq("id", id!);
    await supabase.from("bids").update({ status: "rejected" }).eq("job_request_id", id!).neq("id", bid.id);
    toast.success("Bid accepted!");
    load();
  };

  if (loading) return <Layout><div className="container py-16"><Card className="h-96 animate-pulse" /></div></Layout>;
  if (!job) return <Layout><div className="container py-16 text-center">Job not found.</div></Layout>;

  const cat = getCategory(job.category);
  const isBuyer = user?.id === job.buyer_id;
  const myBid = user ? bids.find((b) => b.bidder_id === user.id) : null;
  const buyerProfile = profiles.get(job.buyer_id);
  const awarded = bids.find((b) => b.status === "accepted");

  return (
    <Layout>
      <div className="container py-8">
        <Button variant="ghost" size="sm" onClick={() => nav(-1)} className="mb-4">
          <ArrowLeft className="mr-1 h-4 w-4" /> Back
        </Button>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <div className="mb-2 flex flex-wrap gap-2">
                <Badge variant="secondary">{cat?.name ?? job.category}</Badge>
                <Badge className="bg-primary text-navy">{job.worker_type}</Badge>
                <Badge variant={job.status === "open" ? "default" : "outline"}>{job.status}</Badge>
              </div>
              <h1 className="font-display text-3xl font-bold text-navy">{job.title}</h1>
              <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
                {job.city && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {job.city}{job.location ? ` · ${job.location}` : ""}</span>}
                <span className="flex items-center gap-1"><Gavel className="h-4 w-4" /> {bids.length} bids</span>
              </div>
              <p className="mt-5 whitespace-pre-wrap text-foreground/80">{job.description}</p>
              {buyerProfile && (
                <Link to={`/seller/${job.buyer_id}`} className="mt-5 flex items-center gap-3 border-t pt-4">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={buyerProfile.avatar_url ?? undefined} />
                    <AvatarFallback className="bg-gradient-mint text-navy text-xs">{buyerProfile.full_name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-xs text-muted-foreground">Posted by</p>
                    <p className="text-sm font-semibold text-navy">{buyerProfile.full_name}</p>
                  </div>
                </Link>
              )}
            </Card>

            <Card className="p-6">
              <h2 className="font-display text-xl font-semibold text-navy">Bids ({bids.length})</h2>
              <div className="mt-4 space-y-3">
                {bids.length === 0 && <p className="text-sm text-muted-foreground">No bids yet. Be the first to bid!</p>}
                {bids.map((b) => {
                  const p = profiles.get(b.bidder_id);
                  return (
                    <div key={b.id} className={`rounded-lg border p-4 ${b.status === "accepted" ? "border-primary bg-primary/5" : ""}`}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <Link to={`/seller/${b.bidder_id}`} className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={p?.avatar_url ?? undefined} />
                            <AvatarFallback className="bg-gradient-mint text-navy text-xs">{p?.full_name?.[0] ?? "?"}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-navy">{p?.full_name ?? "Freelancer"}</p>
                            {p?.city && <p className="text-xs text-muted-foreground">{p.city}</p>}
                          </div>
                        </Link>
                        <div className="text-right">
                          <p className="font-display text-2xl font-bold text-forest">${Number(b.amount).toFixed(0)}</p>
                          {b.delivery_days && <p className="text-xs text-muted-foreground">in {b.delivery_days} days</p>}
                        </div>
                      </div>
                      {b.message && <p className="mt-3 text-sm text-foreground/80">{b.message}</p>}
                      <div className="mt-3 flex items-center justify-between">
                        {b.status === "accepted" && <Badge className="bg-primary text-navy"><Trophy className="mr-1 h-3 w-3" /> Accepted</Badge>}
                        {b.status === "rejected" && <Badge variant="outline"><X className="mr-1 h-3 w-3" /> Not selected</Badge>}
                        {b.status === "pending" && isBuyer && job.status === "open" && (
                          <Button size="sm" onClick={() => acceptBid(b)} className="bg-gradient-mint text-navy">
                            <Check className="mr-1 h-4 w-4" /> Accept bid
                          </Button>
                        )}
                        {b.status === "accepted" && isBuyer && (
                          <Button size="sm" onClick={() => setPay({ open: true, bid: b })} className="bg-gradient-mint text-navy">
                            Pay with EcoCash
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="p-6">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Buyer's budget</p>
              <p className="mt-1 font-display text-4xl font-bold text-forest">${Number(job.budget).toFixed(0)}</p>
              {buyerProfile && (() => {
                const link = waLink(buyerProfile.phone, `Hi ${buyerProfile.full_name ?? ""}, I'm interested in your "${job.title}" job on ZimHustle.`);
                return link ? (
                  <a
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-[#25D366] bg-[#25D366] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
                  >
                    <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                  </a>
                ) : null;
              })()}
            </Card>

            {!isBuyer && job.status === "open" && !myBid && (
              <Card className="p-6">
                <h3 className="font-display text-lg font-semibold text-navy">Place your bid</h3>
                <form onSubmit={placeBid} className="mt-3 space-y-3">
                  <div><Label>Your price (USD)</Label><Input name="amount" type="number" min="1" step="0.01" required /></div>
                  <div><Label>Delivery in days</Label><Input name="delivery_days" type="number" min="1" /></div>
                  <div><Label>Message</Label><Textarea name="message" rows={3} placeholder="Why pick you?" /></div>
                  <Button type="submit" className="w-full bg-gradient-mint text-navy">Submit bid</Button>
                </form>
              </Card>
            )}
            {myBid && (
              <Card className="p-6">
                <p className="text-sm text-muted-foreground">Your bid</p>
                <p className="font-display text-2xl font-bold text-forest">${Number(myBid.amount).toFixed(0)}</p>
                <Badge variant="outline" className="mt-2">{myBid.status}</Badge>
              </Card>
            )}
            {awarded && (
              <JobStatusTracker
                job={job}
                isBuyer={isBuyer}
                isWinningSeller={user?.id === awarded.bidder_id}
                onChange={load}
              />
            )}
            {isBuyer && awarded && user && job.status === "completed" && (
              <JobReviewForm jobId={job.id} sellerId={awarded.bidder_id} buyerId={job.buyer_id} currentUserId={user.id} />
            )}
          </div>
        </div>

        {pay.bid && (
          <EcoCashDialog
            open={pay.open}
            onOpenChange={(o) => setPay({ ...pay, open: o })}
            amount={Number(pay.bid.amount)}
            payeeId={pay.bid.bidder_id}
            jobRequestId={job.id}
            bidId={pay.bid.id}
          />
        )}
      </div>
    </Layout>
  );
};

export default JobDetail;
