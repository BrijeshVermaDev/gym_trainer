export interface FeatureFlags {
  canUseTrainer: boolean;
  canUseChat: boolean;
  canUseVoice: boolean;
}

export interface WorkoutSession {
  id: string;
  userId: string;
  exerciseType: ExerciseType;
  repCount: number;
  startedAt: number;
  endedAt: number | null;
  feedback: string[];
}

export interface AuditEvent {
  id: string;
  userId: string;
  eventType: string;
  payload: Record<string, string>;
  timestamp: number;
}

export enum ExerciseType {
  SQUAT = "SQUAT",
  UPRIGHT = "UPRIGHT",
}

export enum WorkoutStage {
  IDLE = "IDLE",
  UP = "UP",
  DOWN = "DOWN",
}

export interface WorkoutSession {
  userId: string;
  repCount: number;
  durationSeconds: number;
  timestamp: string;
  exerciseType: ExerciseType;
  sessionId: number;
  avgAngle: number;
  formScore: number;
}

export interface PersonalRecord {
  date: string;
  bestFormScore: number;
  exerciseType: ExerciseType;
  maxReps: number;
}

export interface ExtendedUserStats {
  last30DaysReps: number;
  personalRecords: PersonalRecord[];
  avgFormScore: number;
  totalReps: number;
  last7DaysReps: number;
  totalDurationSeconds: number;
  bestStreak: number;
  lastSessionAt?: string;
  totalSessions: number;
}

export enum NotificationType {
  SUBSCRIPTION_EXPIRED = "SUBSCRIPTION_EXPIRED",
  SUBSCRIPTION_UPGRADE = "SUBSCRIPTION_UPGRADE",
  WORKOUT_MILESTONE = "WORKOUT_MILESTONE",
  WELCOME = "WELCOME",
  ADMIN_ALERT = "ADMIN_ALERT",
}

export interface Notification {
  id: string;
  userId: string;
  read: boolean;
  type: NotificationType;
  message: string;
  timestamp: string;
}
