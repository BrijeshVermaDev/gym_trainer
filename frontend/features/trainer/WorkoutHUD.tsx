import { cn } from "@/lib/utils";
import { ExerciseType, WorkoutStage } from "@/types";
import { Activity } from "lucide-react";

interface WorkoutHUDProps {
  repCount: number;
  angle: number;
  stage: WorkoutStage;
  feedback: string;
  formattedTime: string;
  exerciseType: ExerciseType;
}

const stageConfig: Record<WorkoutStage, { label: string; colorClass: string }> =
  {
    [WorkoutStage.IDLE]: {
      label: "READY",
      colorClass: "bg-muted text-muted-foreground border-border",
    },
    [WorkoutStage.DOWN]: {
      label: "DOWN",
      colorClass: "bg-accent/20 text-accent border-accent/50",
    },
    [WorkoutStage.UP]: {
      label: "UP",
      colorClass: "bg-primary/20 text-primary border-primary/50",
    },
  };

function getAngleLabel(exerciseType: ExerciseType): string {
  switch (exerciseType) {
    case ExerciseType.SQUAT:
      return "Knee Angle";
    case ExerciseType.UPRIGHT:
      return "Shoulder Angle";
    default:
      return "Angle";
  }
}

export function WorkoutHUD({
  repCount,
  angle,
  stage,
  feedback,
  formattedTime,
  exerciseType,
}: WorkoutHUDProps) {
  const angleLabel = getAngleLabel(exerciseType);
  const { label: stageLabel, colorClass } = stageConfig[stage];
  return (
    <div
      className="absolute inset-0 pointer-events-none select-none"
      data-ocid="workout.hud"
    >
      {/* Top-right: Timer + mock indicator */}
      <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
        <div className="hud-element flex items-center gap-2 px-3 py-1.5">
          <Activity className="h-3.5 w-3.5 text-primary" />
          <span className="font-mono text-sm font-semibold text-primary">
            {formattedTime}
          </span>
        </div>
      </div>

      {/* Top-left: Stage badge */}
      <div className="absolute top-3 left-3">
        <div
          data-ocid="workout.stage_badge"
          className={cn(
            "border rounded-md px-3 py-1.5 text-xs font-bold font-mono tracking-widest backdrop-blur-sm",
            colorClass,
          )}
        >
          {stageLabel}
        </div>
      </div>

      {/* Bottom-left: Rep counter + angle + feedback */}
      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
        {/* Rep counter */}
        <div
          data-ocid="workout.rep_counter"
          className="hud-element flex flex-col items-center px-5 py-3"
          style={{
            boxShadow:
              repCount > 0
                ? "0 0 24px oklch(0.72 0.2 200 / 0.5), 0 0 8px oklch(0.72 0.2 200 / 0.3)"
                : undefined,
          }}
        >
          <span
            className="font-display font-black text-5xl text-primary leading-none"
            style={{
              textShadow:
                repCount > 0 ? "0 0 20px oklch(0.72 0.2 200 / 0.8)" : undefined,
            }}
          >
            {repCount}
          </span>
          <span className="text-xs text-primary/70 font-mono mt-1 tracking-wider">
            REPS
          </span>
        </div>

        {/* Angle + feedback */}
        <div className="flex flex-col items-end gap-2">
          <div
            data-ocid="workout.angle_display"
            className="hud-element px-3 py-2 text-right"
          >
            <div className="text-xs text-muted-foreground font-mono">
              {angleLabel}
            </div>
            <div className="font-display font-bold text-xl text-primary">
              {angle > 0 ? `${angle}°` : "—"}
            </div>
          </div>
          {feedback && (
            <div
              data-ocid="workout.feedback"
              className="bg-background/80 border border-border/60 rounded-md px-3 py-1.5 text-xs text-foreground backdrop-blur-sm max-w-48 text-right"
            >
              {feedback}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
