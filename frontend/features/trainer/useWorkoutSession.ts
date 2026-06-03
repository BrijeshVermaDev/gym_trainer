import { useTrainerStore } from "@/stores/trainerStore";
import type { ExerciseType } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export function useWorkoutSession() {
  const queryClient = useQueryClient();

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const {
    isActive,
    exerciseType,
    repCount,
    startWorkout,
    stopWorkout,
    resetReps,
  } = useTrainerStore();

  // Timer tick
  useEffect(() => {
    if (isActive) {
      startTimeRef.current = Date.now();
      timerRef.current = setInterval(() => {
        if (startTimeRef.current !== null) {
          setElapsedSeconds(
            Math.floor((Date.now() - startTimeRef.current) / 1000),
          );
        }
      }, 1000);
    } else {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isActive]);

  const saveSessionMutation = useMutation({
    mutationFn: async (params: {
      exerciseType: ExerciseType;
      repCount: number;
      avgAngle: number;
      durationSeconds: number;
    }) => {
      // return actor.saveWorkoutSession(
      //   params.exerciseType as unknown as BackendExerciseType,
      //   BigInt(params.repCount),
      //   params.avgAngle,
      //   BigInt(params.durationSeconds),
      //   BigInt(100),
      // );
      return;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workoutHistory"] });
      queryClient.invalidateQueries({ queryKey: ["userStats"] });
      toast.success("Workout saved!", {
        description: `${repCount} reps recorded.`,
      });
    },
    onError: () => {
      toast.error("Failed to save workout", {
        description: "Your session data could not be saved.",
      });
    },
  });

  const handleStart = useCallback(() => {
    setElapsedSeconds(0);
    startWorkout();
  }, [startWorkout]);

  const handleStop = useCallback(
    (avgAngle: number) => {
      stopWorkout();
      if (repCount > 0) {
        saveSessionMutation.mutate({
          exerciseType,
          repCount,
          avgAngle,
          durationSeconds: elapsedSeconds,
        });
      }
    },
    [stopWorkout, repCount, exerciseType, elapsedSeconds, saveSessionMutation],
  );

  const handleReset = useCallback(() => {
    resetReps();
    setElapsedSeconds(0);
  }, [resetReps]);

  function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  return {
    elapsedSeconds,
    formattedTime: formatTime(elapsedSeconds),
    handleStart,
    handleStop,
    handleReset,
    isSaving: saveSessionMutation.isPending,
  };
}
