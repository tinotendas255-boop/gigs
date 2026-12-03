import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { UserPlus, Search, MessageSquare, Star, Briefcase, Gavel, Trophy, CreditCard } from "lucide-react";

const Step = ({ n, icon: Icon, t, d }: any) => (
  <Card className="relative p-6">
    <span className="absolute -left-3 -top-3 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-mint font-display text-sm font-bold text-navy shadow-soft">{n}</span>
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
      <Icon className="h-5 w-5 text-forest" />
    </div>
    <h3 className="mt-3 font-display text-lg font-semibold text-navy">{t}</h3>
    <p className="mt-1 text-sm text-muted-foreground">{d}</p>
  </Card>
);

const HowItWorks = () => (
  <Layout>
    <section className="bg-gradient-hero py-16 text-navy-foreground">
      <div className="container">
        <h1 className="font-display text-4xl font-bold md:text-5xl">How ZimHustle works</h1>
        <p className="mt-4 max-w-2xl text-lg text-navy-foreground/80">Whether you're hiring or hustling, here's the flow.</p>
      </div>
    </section>

    <section className="container py-14">
      <h2 className="font-display text-2xl font-bold text-navy">For Buyers</h2>
      <p className="text-muted-foreground">Need help with something? Three simple paths.</p>
      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <Step n={1} icon={Search} t="Browse services" d="Search by category, city, or keywords. View profiles and reviews." />
        <Step n={2} icon={MessageSquare} t="Chat with sellers" d="Message directly in-app to scope the job and price." />
        <Step n={3} icon={CreditCard} t="Pay with EcoCash" d="Quick mobile-money payments. Funds tracked in your dashboard." />
        <Step n={4} icon={Star} t="Leave a review" d="Rate your experience so others know who to trust." />
      </div>

      <h2 className="mt-14 font-display text-2xl font-bold text-navy">Reverse Bidding (like inDrive)</h2>
      <p className="text-muted-foreground">Don't want to hunt for sellers? Post a job and let them come to you.</p>
      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <Step n={1} icon={Briefcase} t="Post a job" d="Describe the work, set your budget, pick a city." />
        <Step n={2} icon={Gavel} t="Receive bids" d="Freelancers in that category get notified and place bids." />
        <Step n={3} icon={Trophy} t="Pick the best" d="Compare price, delivery, and seller reviews. Accept your favourite." />
        <Step n={4} icon={CreditCard} t="Pay & complete" d="EcoCash payment, get the work done, leave a rating." />
      </div>

      <h2 className="mt-14 font-display text-2xl font-bold text-navy">For Sellers</h2>
      <p className="text-muted-foreground">Turn your skill into income.</p>
      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <Step n={1} icon={UserPlus} t="Create your profile" d="Add a photo, your city, and a short bio." />
        <Step n={2} icon={Briefcase} t="List services" d="Title, description, price — go live in minutes." />
        <Step n={3} icon={Gavel} t="Bid on jobs" d="Get notified when buyers post in your category." />
        <Step n={4} icon={Star} t="Build reputation" d="Deliver great work, collect reviews, raise your prices." />
      </div>

      <Card className="mt-14 bg-gradient-card p-8 text-center">
        <h3 className="font-display text-2xl font-bold text-navy">Ready to jump in?</h3>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button asChild className="bg-gradient-mint text-navy"><Link to="/auth?mode=signup">Sign up free</Link></Button>
          <Button asChild variant="outline"><Link to="/browse">Browse services</Link></Button>
        </div>
      </Card>
    </section>
  </Layout>
);

export default HowItWorks;
