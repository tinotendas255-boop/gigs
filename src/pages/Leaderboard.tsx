import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ACHIEVEMENT_BADGES, SKILL_LEVELS } from "@/lib/ecosystem";
import { useEcosystem } from "@/lib/ecosystemStore";
import { getCandidateAvatar } from "@/lib/realPhotos";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import { Trophy, Flame, Award, Star, Target, CheckCircle2 } from "lucide-react";

const Leaderboard = () => {
  const { state } = useEcosystem();
  const [board, setBoard] = useState("freelancers");

  const all = useMemo(
    () => [state.myPassport, ...state.candidates],
    [state.myPassport, state.candidates]
  );

  const ranked = useMemo(() => {
    const filterFn = (c: (typeof all)[number]) => {
      const skillNames = c.skills.map((s) => s.skillName.toLowerCase()).join(" ");
      if (board === "designers") return skillNames.includes("design") || skillNames.includes("photoshop");
      if (board === "developers") return skillNames.includes("web") || skillNames.includes("software");
      if (board === "marketers") return skillNames.includes("marketing") || skillNames.includes("social");
      return true;
    };

    return all.filter(filterFn).sort((a, b) => {
      if (board === "improved") return b.streakDays - a.streakDays || b.xp - a.xp;
      return (
        b.overallLevel - a.overallLevel ||
        b.certificatesCount - a.certificatesCount ||
        b.completedJobs - a.completedJobs ||
        b.xp - a.xp
      );
    });
  }, [all, board]);

  const challengePct = Math.min(
    100,
    Math.round(
      (state.weeklyChallenge.completedLessons /
        Math.max(1, state.weeklyChallenge.targetLessons)) *
        100
    )
  );

  return (
    <Layout>
      <section className="bg-gradient-hero py-10 text-white">
        <div className="container">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-xs font-medium text-primary-glow">
            <Trophy className="h-3.5 w-3.5" /> Competence Rankings & Challenges
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold md:text-5xl">
            Leaderboards, Streaks & Achievements
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/75">
            XP fuels daily consistency, while Skill Levels (1–6) and leaderboard standings reward verified assessments, certificates, completed jobs, and 5-star client feedback.
          </p>
        </div>
      </section>

      <div className="container py-8 space-y-8">
        {/* Streak & Weekly Challenge */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Flame className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs uppercase text-muted-foreground">Daily Learning Streak</p>
              <p className="font-display text-2xl font-bold text-navy">{state.myPassport.streakDays} Days</p>
            </div>
          </Card>
          <Card className="p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs uppercase text-muted-foreground">Total XP & Level</p>
              <div className="flex items-center gap-2">
                <p className="font-display text-2xl font-bold text-navy">{state.myPassport.xp} XP</p>
                <SkillLevelBadge level={state.myPassport.overallLevel} />
              </div>
            </div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-primary flex items-center gap-1">
                <Target className="h-3.5 w-3.5" /> Weekly Skill Competition
              </span>
              <span>+{state.weeklyChallenge.xpBonus} XP</span>
            </div>
            <p className="mt-1 font-medium text-sm text-navy">{state.weeklyChallenge.title}</p>
            <Progress value={challengePct} className="mt-2 h-2" />
          </Card>
        </div>

        {/* Category Leaderboards */}
        <div>
          <h2 className="font-display text-2xl font-bold text-navy mb-4">Skill Category Leaderboards</h2>
          <Tabs value={board} onValueChange={setBoard}>
            <TabsList className="flex h-auto flex-wrap gap-1">
              <TabsTrigger value="freelancers">Top Freelancers</TabsTrigger>
              <TabsTrigger value="designers">Top Graphic Designers</TabsTrigger>
              <TabsTrigger value="developers">Top Developers</TabsTrigger>
              <TabsTrigger value="marketers">Top Digital Marketers</TabsTrigger>
              <TabsTrigger value="improved">Most Improved Learners</TabsTrigger>
            </TabsList>

            <TabsContent value={board} className="mt-4">
              <Card className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="p-3.5">Rank</th>
                      <th className="p-3.5">Professional</th>
                      <th className="p-3.5">Skill Level</th>
                      <th className="p-3.5">Certificates</th>
                      <th className="p-3.5">Jobs & Rating</th>
                      <th className="p-3.5 text-right">XP / Streak</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ranked.map((c, idx) => (
                      <tr
                        key={c.id}
                        className={`border-t border-border/60 ${
                          c.id === state.myPassport.id ? "bg-primary/10" : ""
                        }`}
                      >
                        <td className="p-3.5 font-display font-bold text-lg text-primary">
                          #{idx + 1}
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 shrink-0 border border-border/60">
                              <AvatarImage
                                src={c.avatarUrl || getCandidateAvatar(c.id)}
                                alt={c.fullName}
                                className="object-cover object-top"
                              />
                              <AvatarFallback className="bg-gradient-mint text-xs font-bold text-navy">
                                {c.fullName.slice(0, 1).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="font-semibold text-navy">
                                {c.fullName}{" "}
                                {c.id === state.myPassport.id && (
                                  <Badge className="ml-1 bg-primary text-navy text-[10px]">You</Badge>
                                )}
                              </p>
                              <p className="text-xs text-muted-foreground">{c.city} · {c.headline}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <SkillLevelBadge level={c.overallLevel} showFull />
                        </td>
                        <td className="p-3.5">
                          <span className="inline-flex items-center gap-1 text-xs">
                            <Award className="h-3.5 w-3.5 text-amber-400" /> {c.certificatesCount}
                          </span>
                        </td>
                        <td className="p-3.5 text-xs">
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 fill-primary text-primary" /> {c.rating.toFixed(1)} · {c.completedJobs} jobs
                          </span>
                        </td>
                        <td className="p-3.5 text-right text-xs">
                          <span className="font-bold text-navy">{c.xp} XP</span>
                          <span className="block text-muted-foreground">{c.streakDays}d streak</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Badges & 6-Level Progression Reference */}
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy mb-4">Achievement Badges</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {ACHIEVEMENT_BADGES.map((b) => {
                const earned = state.myPassport.badges.includes(b.name);
                return (
                  <Card
                    key={b.id}
                    className={`p-4 ${earned ? "border-primary/50 bg-primary/5" : "opacity-75"}`}
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant={earned ? "default" : "outline"}>{b.category}</Badge>
                      {earned && <CheckCircle2 className="h-4 w-4 text-primary" />}
                    </div>
                    <h3 className="mt-2 font-display font-semibold text-navy">{b.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{b.description}</p>
                  </Card>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-navy mb-4">
              6-Level Competence Progression
            </h2>
            <div className="space-y-2.5">
              {([1, 2, 3, 4, 5, 6] as const).map((lvl) => {
                const info = SKILL_LEVELS[lvl];
                return (
                  <Card key={lvl} className="p-3.5 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <SkillLevelBadge level={lvl} showFull />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{info.description}</p>
                      <p className="mt-1 text-[11px] text-primary">Requirement: {info.criteria}</p>
                    </div>
                  </Card>
                );
              })}
            </div>
            <Button asChild className="mt-4 bg-gradient-mint text-navy">
              <Link to="/learn">Level Up in Learn & Earn →</Link>
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Leaderboard;
