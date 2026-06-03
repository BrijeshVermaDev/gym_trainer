"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ExerciseSelector } from "@/features/trainer/ExerciseSelector";
import { PoseDetector } from "@/features/trainer/PoseDetector";
import { RepCounter } from "@/features/trainer/RepCounter";
import { WorkoutControls } from "@/features/trainer/WorkoutControls";
import { useWorkoutSession } from "@/features/trainer/useWorkoutSession";
import { useAuthStore } from "@/stores/authStore";
import { useSubscriptionStore } from "@/stores/subscriptionStore";
import { useTrainerStore } from "@/stores/trainerStore";
import { ExerciseType } from "@/types";
import { Activity, Brain, Crown, Lock, Mic, Zap } from "lucide-react";
import Link from "next/link";
import {
  Component,
  type ReactNode,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";

class TrainerErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: string }
> {
  state = { hasError: false, error: "" };
  static getDerivedStateFromError(err: Error) {
    return { hasError: true, error: err.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background gap-4 p-8">
          <div className="text-destructive text-5xl">⚠</div>
          <h2 className="text-xl font-display font-bold text-foreground">
            Trainer crashed
          </h2>
          <p className="text-muted-foreground text-sm">{this.state.error}</p>
          <Button
            type="button"
            onClick={() => this.setState({ hasError: false, error: "" })}
          >
            Try Again
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}

function ProGate() {
  const { upgradeToPro } = useSubscriptionStore();
  const proFeatures = [
    {
      icon: Brain,
      label: "AI Pose Detection",
      desc: "Real-time MediaPipe analysis",
    },
    {
      icon: Activity,
      label: "Rep Counting",
      desc: "Automatic posture tracking",
    },
    { icon: Mic, label: "Voice Coaching", desc: "Hands-free audio feedback" },
    { icon: Zap, label: "Form Analytics", desc: "Angle & posture scoring" },
  ];
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen bg-background px-4"
      data-ocid="trainer.pro_gate"
    >
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/20 border border-accent/40 mb-4 glow-amber">
            <Lock className="h-7 w-7 text-accent" />
          </div>
          <h1 className="font-display font-bold text-3xl text-foreground mb-2">
            AI Trainer is PRO
          </h1>
          <p className="text-muted-foreground">
            Upgrade to unlock real-time pose detection and rep counting.
          </p>
        </div>
        <Card className="bg-card border-border mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              What&apos;s included in PRO
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            {proFeatures.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.label} className="flex items-start gap-3">
                  <div className="rounded-lg p-1.5 bg-primary/10 text-primary mt-0.5 flex-shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">
                      {f.label}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {f.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
        <Button
          type="button"
          className="w-full gap-2 bg-accent text-accent-foreground hover:bg-accent/90 glow-amber transition-smooth"
          onClick={upgradeToPro}
          data-ocid="trainer.upgrade_button"
        >
          <Crown className="h-4 w-4" />
          Upgrade to PRO — Unlock Trainer
        </Button>
        <p className="text-center text-xs text-muted-foreground mt-3">
          Simulated upgrade for demo purposes
        </p>
      </div>
    </div>
  );
}

function TrainerContent() {
  const { isActive, exerciseType, repCount, currentAngle, stage, feedback } =
    useTrainerStore();
  const { formattedTime, handleStart, handleStop, handleReset, isSaving } =
    useWorkoutSession();
  const [isCameraReady, setIsCameraReady] = useState(false);
  const avgAngleRef = useRef(currentAngle);
  const handleAvgAngleChange = useCallback((a: number) => {
    avgAngleRef.current = a;
  }, []);
  const handleStopWithAngle = useCallback(() => {
    handleStop(avgAngleRef.current);
  }, [handleStop]);

  const exerciseTypeLabel = useCallback(() => {
    switch (exerciseType) {
      case ExerciseType.SQUAT:
        return "Knee";
      case ExerciseType.UPRIGHT:
        return "Shoulder";
      default:
        return "Angle";
    }
  }, [exerciseType]);

  return (
    <div
      className="flex flex-col h-screen bg-background"
      data-ocid="trainer.page"
    >
      <header className="flex items-center justify-between px-4 py-3 bg-card border-b border-border flex-shrink-0">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="text-muted-foreground hover:text-foreground transition-colors text-sm"
          >
            ← Dashboard
          </Link>
          <Separator orientation="vertical" className="h-4" />
          <div>
            <h1 className="font-display font-bold text-base text-foreground leading-none">
              AI Trainer
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Pose Detection & Rep Counting
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isActive && (
            <Badge
              variant="outline"
              className="border-destructive/60 text-destructive font-mono text-xs animate-pulse"
            >
              ● LIVE {formattedTime}
            </Badge>
          )}
          <Badge
            variant="outline"
            className="border-primary/60 text-primary text-xs"
            data-ocid="trainer.plan_badge"
          >
            PRO
          </Badge>
        </div>
      </header>
      <div className="flex flex-1 min-h-0">
        <div className="flex-1 p-3 min-w-0">
          <div
            className="relative w-full h-full rounded-xl overflow-hidden bg-muted/40 border border-border"
            data-ocid="trainer.camera_container"
            style={{ minHeight: "300px" }}
          >
            <PoseDetector
              exerciseType={exerciseType}
              formattedTime={formattedTime}
              onAvgAngleChange={handleAvgAngleChange}
              onCameraReady={setIsCameraReady}
            />
          </div>
        </div>
        <div className="w-72 flex-shrink-0 border-l border-border bg-card flex flex-col overflow-y-auto">
          <div className="p-4 space-y-4">
            <div>
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Exercise
              </h3>
              <ExerciseSelector disabled={isActive} />
            </div>
            <Separator />
            <div>
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Live Stats
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <RepCounter
                  repCount={repCount}
                  exerciseType={exerciseType}
                />
                <div
                  className="flex flex-col items-center justify-center rounded-xl border border-border bg-muted/30 p-4"
                  data-ocid="trainer.timer_stat"
                >
                  <span className="text-xs text-muted-foreground font-mono uppercase tracking-widest mb-1">
                    Time
                  </span>
                  <span className="font-mono font-bold text-2xl text-foreground">
                    {formattedTime}
                  </span>
                  <span className="text-xs text-muted-foreground mt-0.5">
                    elapsed
                  </span>
                </div>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-2">
              <div
                className="rounded-xl border border-border bg-muted/30 p-3 text-center"
                data-ocid="trainer.angle_stat"
              >
                <div className="text-xs text-muted-foreground font-mono uppercase mb-1">
                  {exerciseTypeLabel()}
                </div>
                <div className="font-display font-bold text-xl text-foreground">
                  {currentAngle > 0 ? `${currentAngle}°` : "—"}
                </div>
              </div>
              <div
                className="rounded-xl border border-border bg-muted/30 p-3 text-center"
                data-ocid="trainer.stage_stat"
              >
                <div className="text-xs text-muted-foreground font-mono uppercase mb-1">
                  Stage
                </div>
                <div
                  className={`font-display font-bold text-sm ${stage === "DOWN" ? "text-accent" : stage === "UP" ? "text-primary" : "text-muted-foreground"}`}
                >
                  {stage === "IDLE" ? "READY" : stage}
                </div>
              </div>
            </div>
            {feedback && (
              <div
                className="rounded-xl border border-border bg-muted/20 p-3 text-xs text-foreground"
                data-ocid="trainer.feedback_panel"
              >
                <div className="text-xs text-muted-foreground font-mono uppercase mb-1">
                  Form Feedback
                </div>
                {feedback}
              </div>
            )}
            <Separator />
            <WorkoutControls
              isActive={isActive}
              isSaving={isSaving}
              isCameraReady={isCameraReady}
              onStart={handleStart}
              onStop={handleStopWithAngle}
              onReset={handleReset}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TrainerPage() {
  const { isPaidPlan } = useAuthStore();
  return (
    <TrainerErrorBoundary>
      {isPaidPlan ? <TrainerContent /> : <ProGate />}
    </TrainerErrorBoundary>
  );
}
