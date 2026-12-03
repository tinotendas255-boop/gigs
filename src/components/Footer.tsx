import { Link } from "react-router-dom";
import { Briefcase } from "lucide-react";

export const Footer = () => (
  <footer className="mt-16 border-t border-border/60 bg-muted/30 pb-20">
    <div className="container py-10">
      <div className="grid gap-8 md:grid-cols-5">
        <div>
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-navy">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-mint">
              <Briefcase className="h-4 w-4 text-navy" />
            </span>
            ZimHustle
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">
            ECO AI-powered skills development, employment, and income ecosystem for Zimbabwe & Africa.
          </p>
        </div>
        <div>
          <p className="font-display text-sm font-semibold text-navy">Learn & Grow</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/learn" className="hover:text-foreground">Learn & Earn Centre</Link></li>
            <li><Link to="/eco-ai" className="hover:text-foreground">ECO AI Coach</Link></li>
            <li><Link to="/leaderboard" className="hover:text-foreground">Rankings & Badges</Link></li>
            <li><Link to="/wallet" className="hover:text-foreground">EcoCash Wallet</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-display text-sm font-semibold text-navy">Marketplace</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/browse" className="hover:text-foreground">Browse services</Link></li>
            <li><Link to="/jobs" className="hover:text-foreground">Job requests</Link></li>
            <li><Link to="/employer" className="hover:text-foreground">Employer Hub & AI Ranking</Link></li>
            <li><Link to="/dashboard" className="hover:text-foreground">Skills Passport</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-display text-sm font-semibold text-navy">Company</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about" className="hover:text-foreground">About</Link></li>
            <li><Link to="/how-it-works" className="hover:text-foreground">How it works</Link></li>
            <li><Link to="/terms" className="hover:text-foreground">Terms & Conditions</Link></li>
            <li><Link to="/admin" className="hover:text-foreground">Admin Console</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-display text-sm font-semibold text-navy">Contact</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><a href="mailto:gigs5331@gmail.com" className="hover:text-foreground">gigs5331@gmail.com</a></li>
            <li><a href="tel:+263789502769" className="hover:text-foreground">+263 789 502 769</a></li>
          </ul>
        </div>
      </div>
      <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} ZimHustle / Gigs — Learn · Practice · Certify · Get Matched · Earn.
      </div>
    </div>
  </footer>
);
