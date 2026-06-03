import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2, Play, RotateCcw, Square } from "lucide-react";

interface WorkoutControlsProps {
  isActive: boolean;
  isSaving: boolean;
  isCameraReady: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
}

export function WorkoutControls({
  isActive,
  isSaving,
  isCameraReady,
  onStart,
  onStop,
  onReset,
}: WorkoutControlsProps) {
  return (
    <div className="flex items-center gap-2" data-ocid="workout.controls">
      {!isActive ? (
        <Button
          type="button"
          onClick={onStart}
          disabled={!isCameraReady || isSaving}
          data-ocid="workout.start_button"
          className="flex-1 gap-2 bg-primary text-primary-foreground hover:bg-primary/90 glow-cyan transition-smooth"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )}
          {isSaving ? "Saving…" : "Start Workout"}
        </Button>
      ) : (
        <Button
          type="button"
          onClick={onStop}
          variant="destructive"
          data-ocid="workout.stop_button"
          className="flex-1 gap-2 transition-smooth"
        >
          <Square className="h-4 w-4 fill-current" />
          Stop & Save
        </Button>
      )}
      <Button
        type="button"
        onClick={onReset}
        variant="outline"
        size="icon"
        disabled={isActive}
        data-ocid="workout.reset_button"
        aria-label="Reset reps"
        className={cn(
          "border-border transition-smooth",
          !isActive && "hover:border-primary/50 hover:text-primary",
        )}
      >
        <RotateCcw className="h-4 w-4" />
      </Button>
    </div>
  );
}
