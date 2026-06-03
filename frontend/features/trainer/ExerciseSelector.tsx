import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTrainerStore } from "@/stores/trainerStore";
import { ExerciseType } from "@/types";
import { Dumbbell, PersonStanding } from "lucide-react";

interface ExerciseSelectorProps {
  disabled?: boolean;
}

const exercises: {
  type: ExerciseType;
  label: string;
  description: string;
  muscles: string[];
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    type: ExerciseType.SQUAT,
    label: "Squat",
    description:
      "Compound lower-body movement targeting quads, glutes, and hamstrings.",
    muscles: ["Quads", "Glutes", "Core"],
    icon: PersonStanding,
  },
  {
    type: ExerciseType.UPRIGHT,
    label: "Up-Right",
    description:
      "Upright posture exercise targeting core strength and balance.",
    muscles: ["Core"],
    icon: PersonStanding,
  },
];

export function ExerciseSelector({ disabled }: ExerciseSelectorProps) {
  const { exerciseType, setExercise } = useTrainerStore();

  return (
    <div className="grid grid-cols-1 gap-3" data-ocid="exercise.selector">
      {exercises.map((ex) => {
        const Icon = ex.icon;
        const isSelected = exerciseType === ex.type;
        return (
          <button
            key={ex.type}
            type="button"
            onClick={() => !disabled && setExercise(ex.type)}
            data-ocid={`exercise.${ex.type.toLowerCase()}_button`}
            disabled={disabled}
            className={cn(
              "relative rounded-xl border p-4 text-left transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isSelected
                ? "border-primary bg-primary/10 shadow-md glow-cyan"
                : "border-border bg-card hover:border-primary/50 hover:bg-card/80",
              disabled && "opacity-50 cursor-not-allowed",
            )}
          >
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  "rounded-lg p-2",
                  isSelected
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "font-display font-semibold text-sm",
                      isSelected ? "text-primary" : "text-foreground",
                    )}
                  >
                    {ex.label}
                  </span>
                  {isSelected && (
                    <Badge
                      variant="outline"
                      className="border-primary/60 text-primary text-xs px-1.5"
                    >
                      Active
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground text-xs mt-0.5 line-clamp-2">
                  {ex.description}
                </p>
                <div className="flex gap-1 mt-2 flex-wrap">
                  {ex.muscles.map((m) => (
                    <span
                      key={m}
                      className="text-xs bg-muted/60 text-muted-foreground rounded px-1.5 py-0.5"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
