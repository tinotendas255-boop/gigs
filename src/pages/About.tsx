import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Briefcase, Users, MapPin, Sparkles, Heart, Shield } from "lucide-react";

const About = () => (
  <Layout>
    <section className="bg-gradient-hero py-16 text-navy-foreground">
      <div className="container">
        <h1 className="font-display text-4xl font-bold md:text-5xl">About ZimHustle</h1>
        <p className="mt-4 max-w-2xl text-lg text-navy-foreground/80">
          The freelance marketplace built for Zimbabwe — where skilled professionals and hands-on hustlers meet buyers ready to pay.
        </p>
      </div>
    </section>

    <section className="container py-12">
      <Card className="p-8">
        <h2 className="font-display text-2xl font-bold text-navy">Our story</h2>
        <p className="mt-3 text-foreground/80">
          ZimHustle exists because every Zimbabwean has a hustle — whether it's coding, designing, gardening, or moving heavy stuff.
          We make it simple to turn that hustle into income, and easy for buyers to find trusted help locally.
        </p>
      </Card>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {[
          { icon: Users, t: "Two tracks", d: "Skilled (designers, devs, writers) and Unskilled (gardeners, movers, builders) — all welcome." },
          { icon: MapPin, t: "Local-first", d: "City filters, maps, and EcoCash payments built for the Zim hustler." },
          { icon: Shield, t: "Real reviews", d: "Star ratings keep the community honest and quality high." },
          { icon: Sparkles, t: "Reverse bidding", d: "Post a job, get bids from freelancers — like inDrive for hustles." },
          { icon: Briefcase, t: "Direct messaging", d: "Chat with sellers in-app, no middleman." },
          { icon: Heart, t: "Made in Zim", d: "Built locally, for locals. Your hustle, your rules." },
        ].map((f) => (
          <Card key={f.t} className="p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-mint shadow-soft">
              <f.icon className="h-5 w-5 text-navy" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-navy">{f.t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-10 bg-gradient-card p-8 text-center">
        <h3 className="font-display text-2xl font-bold text-navy">Ready to start hustling?</h3>
        <p className="mt-2 text-muted-foreground">Join thousands of Zimbabweans earning on ZimHustle.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button asChild className="bg-gradient-mint text-navy"><Link to="/auth?mode=signup">Create an account</Link></Button>
          <Button asChild variant="outline"><Link to="/how-it-works">How it works</Link></Button>
        </div>
      </Card>
    </section>
  </Layout>
);

export default About;
