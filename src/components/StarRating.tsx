import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
  className?: string;
}

export const StarRating = ({ value, onChange, size = 18, className }: Props) => {
  const interactive = !!onChange;
  return (
    <div className={cn("inline-flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(n)}
          className={cn(interactive && "cursor-pointer transition-transform hover:scale-110", !interactive && "cursor-default")}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
        >
          <Star
            style={{ width: size, height: size }}
            className={cn(n <= value ? "fill-primary text-primary" : "fill-none text-muted-foreground/40")}
          />
        </button>
      ))}
    </div>
  );
};
