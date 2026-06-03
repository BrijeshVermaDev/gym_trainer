import { useTrainerStore } from "@/stores/trainerStore";
import { WorkoutStage, type ExerciseType } from "@/types";
import { CameraOff, Wifi } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { WorkoutHUD } from "./WorkoutHUD";
import { usePoseDetection } from "./usePoseDetection";
import { analyzeExercise } from "./poseUtils";
import { Landmark } from "./poseUtils";

interface CameraState {
  isActive: boolean;
  isLoading: boolean;
  error: string | null;
}

interface PoseDetectorProps {
  exerciseType: ExerciseType;
  formattedTime: string;
  onAvgAngleChange: (angle: number) => void;
  onCameraReady: (ready: boolean) => void;
}

export function PoseDetector({
  exerciseType,
  formattedTime,
  onCameraReady,
}: PoseDetectorProps) {
  const previousStage = useRef(WorkoutStage.IDLE);

  const {
    isActive,
    repCount,
    currentAngle,
    stage,
    feedback,
    setAngle,
    setStage,
    setFeedback,
    incrementRep,
  } = useTrainerStore();

  const poseDetectionCallback = useCallback(
    (landmarks: Landmark[]) => {
      if (!isActive) return;

      const { angle, stage, didCompleteRep, feedback } = analyzeExercise(
        exerciseType,
        landmarks,
        previousStage.current,
      );

      setAngle(angle);
      setFeedback(feedback);
      setStage(stage);

      if (didCompleteRep) {
        incrementRep();
      }

      previousStage.current = stage;
    },
    [exerciseType, incrementRep, isActive, setAngle, setFeedback, setStage],
  );

  const { streamRef, videoRef, canvasRef, handleStartDetection } =
    usePoseDetection(poseDetectionCallback);

  const [camState, setCamState] = useState<CameraState>({
    isActive: false,
    isLoading: false,
    error: null,
  });

  const startCamera = useCallback(async () => {
    setCamState({ isActive: false, isLoading: true, error: null });
    try {
      setCamState({ isActive: true, isLoading: false, error: null });
      onCameraReady(true);
      await handleStartDetection();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Camera access denied";
      setCamState({ isActive: false, isLoading: false, error: msg });
      onCameraReady(false);
    }
  }, [onCameraReady, handleStartDetection]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    startCamera();
    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) track.stop();
        streamRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (camState.error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3">
        <CameraOff className="h-10 w-10 text-destructive" />
        <p className="text-sm text-destructive font-medium">{camState.error}</p>
        <button
          type="button"
          onClick={startCamera}
          className="text-xs text-primary underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (camState.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-sm">Initializing camera…</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl">
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        playsInline
        muted
        style={{ transform: "scaleX(-1)" }}
      />

      {/* Canvas overlay for pose visualization */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover z-[25] pointer-events-none"
        style={{ transform: "scaleX(-1)" }}
      />
      {camState.isActive && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-destructive/90 text-destructive-foreground rounded-full px-2.5 py-0.5 text-xs font-medium z-10">
          <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
          LIVE
        </div>
      )}

      {isActive && (
        <WorkoutHUD
          repCount={repCount}
          angle={currentAngle}
          stage={stage}
          feedback={feedback}
          formattedTime={formattedTime}
          exerciseType={exerciseType}
        />
      )}

      {!isActive && camState.isActive && (
        <div className="absolute inset-0 bg-background/60 flex items-center justify-center backdrop-blur-[1px] z-10">
          <div className="text-center">
            <Wifi className="h-8 w-8 text-primary mx-auto mb-2 animate-pulse" />
            <p className="text-sm text-foreground font-medium">
              Ready to detect
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Press Start Workout to begin
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
