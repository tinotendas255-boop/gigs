import { useEffect, useState, FormEvent, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Send } from "lucide-react";
import { toast } from "sonner";

const Messages = () => {
  const { user, loading: authLoading } = useAuth();
  const { conversationId } = useParams();
  const nav = useNavigate();
  const [convs, setConvs] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [partner, setPartner] = useState<any>(null);
  const [serviceTitle, setServiceTitle] = useState<string>("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (!authLoading && !user) nav("/auth"); }, [user, authLoading, nav]);

  const loadConvs = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("conversations")
      .select("id,buyer_id,seller_id,service_id,updated_at")
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      .order("updated_at", { ascending: false });
    if (!data) return;
    const partnerIds = data.map((c) => (c.buyer_id === user.id ? c.seller_id : c.buyer_id));
    const serviceIds = data.map((c) => c.service_id).filter(Boolean) as string[];
    const [profsRes, svcRes] = await Promise.all([
      supabase.from("profiles").select("user_id,full_name,avatar_url").in("user_id", partnerIds),
      serviceIds.length ? supabase.from("services").select("id,title").in("id", serviceIds) : Promise.resolve({ data: [] as any[] }),
    ]);
    const pmap = new Map((profsRes.data ?? []).map((p: any) => [p.user_id, p]));
    const smap = new Map(((svcRes as any).data ?? []).map((s: any) => [s.id, s]));
    setConvs(data.map((c) => ({
      ...c,
      partner: pmap.get(c.buyer_id === user.id ? c.seller_id : c.buyer_id),
      service: c.service_id ? smap.get(c.service_id) : null,
    })));
  };

  useEffect(() => { loadConvs(); }, [user]);

  useEffect(() => {
    if (!conversationId || !user) return;
    (async () => {
      const conv = convs.find((c) => c.id === conversationId);
      if (conv) { setPartner(conv.partner); setServiceTitle(conv.service?.title ?? ""); }
      const { data } = await supabase.from("messages").select("*").eq("conversation_id", conversationId).order("created_at");
      setMessages(data ?? []);
    })();

    const channel = supabase
      .channel(`msg-${conversationId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => setMessages((m) => [...m, payload.new as any]))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [conversationId, user, convs.length]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !conversationId || !user) return;
    const content = input.trim().slice(0, 2000);
    setInput("");
    const { error } = await supabase.from("messages").insert({ conversation_id: conversationId, sender_id: user.id, content });
    if (error) toast.error(error.message);
  };

  if (authLoading || !user) return <Layout><div className="container py-16">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container py-8">
        <h1 className="mb-6 font-display text-3xl font-bold text-navy">Messages</h1>
        <div className="grid gap-4 md:grid-cols-[320px_1fr]">
          <Card className="overflow-hidden">
            <div className="border-b border-border bg-muted/30 px-4 py-2 text-sm font-medium text-muted-foreground">Conversations</div>
            {convs.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">No conversations yet.</div>
            ) : (
              <ul className="divide-y divide-border">
                {convs.map((c) => (
                  <li key={c.id}>
                    <Link to={`/messages/${c.id}`} className={`flex items-center gap-3 px-4 py-3 transition-smooth hover:bg-accent ${conversationId === c.id ? "bg-accent" : ""}`}>
                      <Avatar className="h-9 w-9"><AvatarImage src={c.partner?.avatar_url ?? undefined} /><AvatarFallback className="bg-gradient-mint text-navy text-xs">{c.partner?.full_name?.[0]?.toUpperCase() ?? "?"}</AvatarFallback></Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-foreground">{c.partner?.full_name ?? "User"}</p>
                        {c.service && <p className="truncate text-xs text-muted-foreground">{c.service.title}</p>}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="flex h-[70vh] flex-col">
            {!conversationId ? (
              <div className="flex flex-1 items-center justify-center text-muted-foreground">Pick a conversation</div>
            ) : (
              <>
                <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                  <Avatar><AvatarImage src={partner?.avatar_url ?? undefined} /><AvatarFallback className="bg-gradient-mint text-navy">{partner?.full_name?.[0]?.toUpperCase() ?? "?"}</AvatarFallback></Avatar>
                  <div>
                    <p className="font-display font-semibold text-navy">{partner?.full_name ?? "User"}</p>
                    {serviceTitle && <p className="text-xs text-muted-foreground">Re: {serviceTitle}</p>}
                  </div>
                </div>
                <div className="flex-1 space-y-2 overflow-y-auto p-4">
                  {messages.map((m) => {
                    const mine = m.sender_id === user.id;
                    return (
                      <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${mine ? "bg-gradient-mint text-navy" : "bg-muted text-foreground"}`}>{m.content}</div>
                      </div>
                    );
                  })}
                  <div ref={endRef} />
                </div>
                <form onSubmit={send} className="flex gap-2 border-t border-border p-3">
                  <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message..." maxLength={2000} />
                  <Button type="submit" className="bg-gradient-mint text-navy"><Send className="h-4 w-4" /></Button>
                </form>
              </>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Messages;
