import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { SKILL_LEVELS, type SkillLevelNumber, type UserSkill } from "@/lib/ecosystem";
import { CheckCircle2, Award } from "lucide-react";

export const SkillLevelBadge = ({
  level,
  showFull = false,
}: {
  level: SkillLevelNumber;
  showFull?: boolean;
}) => {
  const info = SKILL_LEVELS[level] ?? SKILL_LEVELS[1];
  return (
    <Badge variant="outline" className={`border ${info.badgeClass}`}>
      {showFull ? `Level ${info.level} – ${info.name}` : info.shortLabel}
    </Badge>
  );
};

export const SkillProgressCard = ({ skill }: { skill: UserSkill }) => {
  const info = SKILL_LEVELS[skill.level] ?? SKILL_LEVELS[1];
  const pct = Math.round((skill.level / 6) * 100);
  return (
    <div className="rounded-xl border border-border/60 bg-card/80 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-display font-semibold text-navy">{skill.skillName}</span>
          {skill.projectVerified && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
              <CheckCircle2 className="h-3.5 w-3.5" /> Verified
            </span>
          )}
          {skill.certificateId && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400">
              <Award className="h-3.5 w-3.5" /> Certified
            </span>
          )}
        </div>
        <SkillLevelBadge level={skill.level} showFull />
      </div>
      <div className="mt-2.5 flex items-center gap-3">
        <Progress value={pct} className="h-2 flex-1" />
        <span className="text-xs font-medium text-muted-foreground">{skill.level}/6</span>
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">{info.description}</p>
    </div>
  );
};
