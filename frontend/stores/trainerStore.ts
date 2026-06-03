import { ExerciseType, WorkoutStage } from "@/types";
import { create } from "zustand";

interface TrainerState {
  exerciseType: ExerciseType;
  repCount: number;
  currentAngle: number;
  stage: WorkoutStage;
  feedback: string;
  isActive: boolean;
  setExercise: (type: ExerciseType) => void;
  incrementRep: () => void;
  setAngle: (angle: number) => void;
  setStage: (stage: WorkoutStage) => void;
  setFeedback: (feedback: string) => void;
  startWorkout: () => void;
  stopWorkout: () => void;
  resetReps: () => void;
}

export const useTrainerStore = create<TrainerState>((set) => ({
  exerciseType: ExerciseType.SQUAT,
  repCount: 0,
  currentAngle: 0,
  stage: WorkoutStage.IDLE,
  feedback: "",
  isActive: false,

  setExercise: (type) =>
    set({
      exerciseType: type,
      repCount: 0,
      stage: WorkoutStage.IDLE,
      feedback: "",
    }),
  incrementRep: () => set((s) => ({ repCount: s.repCount + 1 })),
  setAngle: (angle) => set({ currentAngle: angle }),
  setStage: (stage) => set({ stage }),
  setFeedback: (feedback) => set({ feedback }),
  startWorkout: () =>
    set({
      isActive: true,
      repCount: 0,
      stage: WorkoutStage.IDLE,
    }),
  stopWorkout: () => set({ isActive: false, stage: WorkoutStage.IDLE }),
  resetReps: () => set({ repCount: 0, stage: WorkoutStage.IDLE }),
}));
