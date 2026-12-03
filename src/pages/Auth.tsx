import { useState, FormEvent, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { z } from "zod";

const signupSchema = z.object({
  full_name: z.string().trim().min(2, "Name too short").max(100),
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(6, "Min 6 characters").max(72),
});

const Auth = () => {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const [tab, setTab] = useState(params.get("mode") === "signup" ? "signup" : "signin");
  const [loading, setLoading] = useState(false);
  const [workerType, setWorkerType] = useState<"buyer" | "skilled" | "unskilled" | "both">("buyer");
  const refCode = params.get("ref")?.toUpperCase() ?? "";
  const redirectTo = params.get("redirect") || "/dashboard";

  useEffect(() => { if (user) nav(redirectTo, { replace: true }); }, [user, nav, redirectTo]);

  const signIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
    });
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success("Welcome back!"); /* navigation handled by useEffect once user updates */ }
  };

  const signUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      full_name: String(fd.get("full_name") ?? ""),
      email: String(fd.get("email") ?? ""),
      password: String(fd.get("password") ?? ""),
    };
    const parsed = signupSchema.safeParse(data);
    if (!parsed.success) { toast.error(parsed.error.errors[0].message); return; }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
          emailRedirectTo: `${window.location.origin}${redirectTo}`,
        data: { full_name: data.full_name, worker_type: workerType, referred_by: refCode || undefined },
      },
    });
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success("Account created! Welcome to ZimHustle."); /* navigation handled by useEffect once user updates */ }
  };

  return (
    <Layout>
      <div className="container flex justify-center py-16">
        <Card className="w-full max-w-md p-8 shadow-card">
          <div className="mb-6 text-center">
            <h1 className="font-display text-2xl font-bold text-navy">Welcome to ZimHustle</h1>
            <p className="text-sm text-muted-foreground">Hire talent or start hustling today.</p>
          </div>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="grid grid-cols-2">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Sign up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="mt-6">
              <form onSubmit={signIn} className="space-y-4">
                <div><Label>Email</Label><Input name="email" type="email" required /></div>
                <div><Label>Password</Label><Input name="password" type="password" required /></div>
                <Button type="submit" disabled={loading} className="w-full bg-gradient-mint text-navy">
                  {loading ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="mt-6">
              <form onSubmit={signUp} className="space-y-4">
                <div><Label>Full name</Label><Input name="full_name" required /></div>
                <div><Label>Email</Label><Input name="email" type="email" required /></div>
                <div><Label>Password</Label><Input name="password" type="password" minLength={6} required /></div>
                {refCode && (
                  <div className="rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-xs text-foreground">
                    Referred with code <span className="font-mono font-semibold">{refCode}</span>
                  </div>
                )}
                <div>
                  <Label>I want to...</Label>
                  <RadioGroup value={workerType} onValueChange={(v) => setWorkerType(v as any)} className="mt-2 grid grid-cols-2 gap-2">
                    {[
                      { v: "buyer", l: "Hire" },
                      { v: "skilled", l: "Sell skilled" },
                      { v: "unskilled", l: "Sell labour" },
                      { v: "both", l: "Both" },
                    ].map((o) => (
                      <label key={o.v} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-sm transition-smooth ${workerType === o.v ? "border-primary bg-accent" : "border-border hover:border-primary/50"}`}>
                        <RadioGroupItem value={o.v} /> {o.l}
                      </label>
                    ))}
                  </RadioGroup>
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-gradient-mint text-navy">
                  {loading ? "Creating..." : "Create account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            <Link to="/" className="underline-offset-4 hover:underline">Back to home</Link>
          </p>
        </Card>
      </div>
    </Layout>
  );
};

export default Auth;
