import { cn } from "@/lib/utils";
import type { ExerciseType } from "@/types";

interface RepCounterProps {
  repCount: number;
  exerciseType: ExerciseType;
  className?: string;
}

export function RepCounter({
  repCount,
  exerciseType,
  className,
}: RepCounterProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-primary/40 bg-primary/5 p-4",
        className,
      )}
      data-ocid="workout.rep_stat"
    >
      <span className="text-xs text-muted-foreground font-mono uppercase tracking-widest mb-1">
        {exerciseType}
      </span>
      <span
        className="font-display font-black text-4xl text-primary"
        style={{
          textShadow:
            repCount > 0 ? "0 0 16px oklch(0.72 0.2 200 / 0.7)" : undefined,
        }}
      >
        {repCount}
      </span>
      <span className="text-xs text-muted-foreground mt-0.5">
        reps completed
      </span>
    </div>
  );
}
