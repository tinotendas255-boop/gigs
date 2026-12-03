import { useState, FormEvent } from "react";
import { useLocation, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { callEcoAi } from "@/lib/ecosystem";
import { useEcosystem } from "@/lib/ecosystemStore";
import { Sparkles, Send, Loader2, ArrowUpRight, Bot, User, RotateCcw } from "lucide-react";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

export const EcoAiAssistant = () => {
  const { pathname } = useLocation();
  const { state } = useEcosystem();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"tutor" | "career" | "cv" | "interview">("tutor");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Mhoro! I am ECO AI — your personal skills coach, evaluator, and career assistant. Ask me to explain a skill, review your career path, prepare for interviews, or help with a job!",
    },
  ]);

  const quickPrompts =
    pathname.startsWith("/employer")
      ? [
          "What skills should I look for when hiring a social media manager in Zimbabwe?",
          "Give me 3 practical interview questions for a web developer.",
        ]
      : pathname.startsWith("/learn")
        ? [
            "Recommend the highest-income digital skill I can learn in 2 weeks.",
            "Give me a practical exercise to reach Level 3 Intermediate.",
          ]
        : [
            "Recommend what skill I should learn next based on my Skills Passport.",
            "Help me write a persuasive freelance proposal for a $50 job.",
            "How do I level up from Level 2 Developing to Level 4 Advanced?",
          ];

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setError(null);
    const historySnapshot = messages.slice(1);
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);
    try {
      const data = await callEcoAi<{ reply: string }>("coach", {
        mode,
        prompt: trimmed,
        history: historySnapshot,
        context: { currentPage: pathname, activeRole: state.activeRole },
        userProfile: {
          fullName: state.myPassport.fullName,
          overallLevel: state.myPassport.overallLevel,
          city: state.myPassport.city,
          skills: state.myPassport.skills.map((s) => `${s.skillName} (L${s.level})`),
          certificates: state.certificates.length,
        },
      });
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach ECO AI");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          size="default"
          className="fixed bottom-4 right-4 z-40 whitespace-nowrap rounded-full bg-gradient-mint px-4 text-navy shadow-card hover:opacity-95"
        >
          <Sparkles className="mr-1.5 h-4 w-4" /> Ask ECO AI
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border/60 p-4">
          <div className="flex items-center justify-between pr-6">
            <SheetTitle className="flex items-center gap-2 font-display text-lg">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-mint text-navy">
                <Sparkles className="h-4 w-4" />
              </span>
              ECO AI Assistant
            </SheetTitle>
            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title="New ECO AI chat"
                  onClick={() => {
                    setMessages((prev) => [prev[0]]);
                    setError(null);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button asChild variant="ghost" size="sm" onClick={() => setOpen(false)}>
                <Link to="/eco-ai">
                  Full Hub <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(
              [
                { id: "tutor", label: "Tutor" },
                { id: "career", label: "Career" },
                { id: "cv", label: "CV & Bids" },
                { id: "interview", label: "Interview" },
              ] as const
            ).map((m) => (
              <Badge
                key={m.id}
                variant={mode === m.id ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setMode(m.id)}
              >
                {m.label}
              </Badge>
            ))}
          </div>
        </SheetHeader>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "assistant" && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-primary text-navy font-medium"
                    : "border border-border/60 bg-muted/50 text-foreground"
                }`}
              >
                {m.content}
              </div>
              {m.role === "user" && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-foreground">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" /> ECO AI is thinking...
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
              {error}
            </div>
          )}
        </div>

        <div className="border-t border-border/60 p-3 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendPrompt(qp)}
                className="rounded-md border border-border/60 bg-muted/40 px-2 py-1 text-left text-[11px] text-muted-foreground transition hover:border-primary hover:text-foreground"
              >
                {qp}
              </button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask ECO AI anything..."
              disabled={loading}
            />
            <Button type="submit" size="icon" disabled={loading || !input.trim()} className="bg-gradient-mint text-navy shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
};
