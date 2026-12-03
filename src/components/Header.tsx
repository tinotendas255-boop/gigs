import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import {
  LogOut,
  LayoutDashboard,
  MessageSquare,
  Menu,
  Sparkles,
  Wallet,
  Shield,
} from "lucide-react";
import { NotificationBell } from "./NotificationBell";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import logo from "@/assets/logo.jpeg";

const NAV_LINKS = [
  { to: "/learn", label: "Learn" },
  { to: "/browse", label: "Services" },
  { to: "/jobs", label: "Jobs" },
  { to: "/employer", label: "Employers" },
  { to: "/leaderboard", label: "Rankings" },
];

export const Header = () => {
  const { user, signOut } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { pathname } = useLocation();
  const nav = useNavigate();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-6">
        {/* Zone 1: Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-xl font-bold text-navy"
        >
          <img
            src={logo}
            alt="Gigs"
            className="h-9 w-9 shrink-0 rounded-lg object-cover"
          />
          <span>Gigs</span>
        </Link>

        {/* Zone 2: Primary navigation (single-line, never wraps) */}
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 text-sm font-medium transition-colors underline-offset-4 hover:text-foreground hover:underline ${
                  active ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Primary actions */}
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => nav("/eco-ai")}
            className="hidden whitespace-nowrap shrink-0 text-primary sm:inline-flex"
          >
            <Sparkles className="mr-1.5 h-4 w-4" /> ECO AI
          </Button>

          {user ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="hidden whitespace-nowrap shrink-0 md:inline-flex"
                onClick={() => nav("/dashboard")}
              >
                <LayoutDashboard className="mr-1.5 h-4 w-4" /> Dashboard
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => nav("/wallet")}
                aria-label="EcoCash Wallet"
                className="hidden shrink-0 xl:inline-flex"
              >
                <Wallet className="h-4 w-4" />
              </Button>
              {isAdmin && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => nav("/admin")}
                  aria-label="Admin"
                  className="hidden shrink-0 xl:inline-flex"
                >
                  <Shield className="h-4 w-4" />
                </Button>
              )}
              <NotificationBell />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => nav("/messages")}
                aria-label="Messages"
                className="shrink-0"
              >
                <MessageSquare className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={signOut}
                aria-label="Sign out"
                className="hidden shrink-0 md:inline-flex"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => nav("/dashboard")}
                className="hidden whitespace-nowrap shrink-0 md:inline-flex"
              >
                Passport
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => nav("/auth")}
                className="hidden whitespace-nowrap shrink-0 sm:inline-flex"
              >
                Sign in
              </Button>
              <Button
                size="sm"
                className="whitespace-nowrap shrink-0 bg-gradient-mint text-navy shadow-soft hover:opacity-95"
                onClick={() => nav("/auth?mode=signup")}
              >
                Join
              </Button>
            </>
          )}

          {/* Drawer menu for tablet & mobile */}
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 lg:hidden"
                aria-label="Menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 overflow-y-auto">
              <nav className="mt-8 flex flex-col gap-1">
                {[
                  { to: "/learn", label: "Learn & Earn Courses" },
                  { to: "/eco-ai", label: "ECO AI Coach" },
                  { to: "/browse", label: "Browse Services" },
                  { to: "/jobs", label: "Job Requests" },
                  { to: "/employer", label: "Employer Hub" },
                  { to: "/leaderboard", label: "Rankings & Badges" },
                  { to: "/wallet", label: "EcoCash Wallet" },
                  { to: "/dashboard", label: "Skills Passport & Dashboard" },
                  { to: "/admin", label: "Admin Console" },
                  { to: "/how-it-works", label: "How it works" },
                  { to: "/about", label: "About" },
                  { to: "/terms", label: "Terms" },
                ].map((l) => (
                  <SheetClose asChild key={l.to}>
                    <Link
                      to={l.to}
                      className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-muted"
                    >
                      {l.label}
                    </Link>
                  </SheetClose>
                ))}
                {user ? (
                  <>
                    <SheetClose asChild>
                      <Link
                        to="/messages"
                        className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-muted"
                      >
                        Messages
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <button
                        onClick={signOut}
                        className="rounded-md px-3 py-2.5 text-left text-sm font-medium hover:bg-muted"
                      >
                        Sign out
                      </button>
                    </SheetClose>
                  </>
                ) : (
                  <>
                    <SheetClose asChild>
                      <Link
                        to="/auth"
                        className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-muted"
                      >
                        Sign in
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        to="/auth?mode=signup"
                        className="rounded-md bg-gradient-mint px-3 py-2.5 text-sm font-semibold text-navy"
                      >
                        Join Gigs
                      </Link>
                    </SheetClose>
                  </>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
