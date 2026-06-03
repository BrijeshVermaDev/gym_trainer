"use client";

import { BaseLayout } from "@/components/BaseLayout";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuthStore } from "@/stores/authStore";
import { LayoutGrid, Lock, Trophy, Zap } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

function QuickActionCard({
  icon: Icon,
  title,
  description,
  href,
  disabled,
  disabledReason,
  ocid,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  href: string;
  disabled?: boolean;
  disabledReason?: string;
  ocid: string;
}) {
  const inner = (
    <Card
      data-ocid={ocid}
      className={`group transition-smooth cursor-pointer ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "hover:border-primary/40 hover:bg-muted/30"
      }`}
    >
      <CardContent className="flex items-center gap-4 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-smooth">
          {disabled ? (
            <Lock className="h-5 w-5 text-muted-foreground" />
          ) : (
            <Icon className="h-5 w-5 text-primary" />
          )}
        </div>
        <div className="min-w-0">
          <p className="font-display text-sm font-semibold text-foreground">
            {title}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {description}
          </p>
        </div>
      </CardContent>
    </Card>
  );

  if (disabled) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div>{inner}</div>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p className="text-xs">{disabledReason ?? "Requires PRO plan"}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return <Link href={href}>{inner}</Link>;
}

export default function DashboardPage() {
  const { currentUser, isPaidPlan } = useAuthStore();
  const canUseTrainer = isPaidPlan;
  const firstName = currentUser?.name?.split(" ")[0] ?? "Athlete";
  const initials =
    currentUser?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ?? "U";

  return (
    <BaseLayout>
      <TooltipProvider>
        <div className="space-y-6" data-ocid="dashboard.page">
          {/* Header: profile + greeting */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12 border-2 border-primary/30">
                <AvatarFallback className="bg-primary/20 text-primary font-display text-base font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-xl font-bold text-foreground">
                    Welcome back, {firstName} 👋
                  </h2>
                  <Badge
                    variant={
                      currentUser?.role === "admin" ? "default" : "secondary"
                    }
                    className="text-xs uppercase tracking-wide"
                    data-ocid="dashboard.user_role_badge"
                  >
                    {currentUser?.role ?? "SUBSCRIBER"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {currentUser?.username ?? ""}
                </p>
              </div>
            </div>
            {!canUseTrainer ? (
              <Button
                asChild
                size="sm"
                variant="default"
                data-ocid="dashboard.upgrade_button"
              >
                <Link href="/subscription">Upgrade to PRO</Link>
              </Button>
            ) : (
              <Button
                asChild
                size="sm"
                className="glow-cyan"
                data-ocid="dashboard.start_trainer_button"
              >
                <Link href="/trainer">
                  <Zap className="mr-2 h-4 w-4" />
                  Start AI Trainer
                </Link>
              </Button>
            )}
          </motion.div>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-display text-sm font-semibold text-foreground">
                Quick Actions
              </h3>
            </div>
            <div>
              <QuickActionCard
                icon={Zap}
                title="Start Workout"
                description={
                  canUseTrainer ? "Launch AI trainer" : "PRO required"
                }
                href="/trainer"
                disabled={!canUseTrainer}
                disabledReason="Upgrade to PRO to use the AI Trainer"
                ocid="dashboard.quick_action.start_workout"
              />
            </div>
            <div>
              <QuickActionCard
                icon={Trophy}
                title="Manage Plan"
                description="Upgrade or manage billing"
                href="/subscription"
                ocid="dashboard.quick_action.manage_plan"
              />
            </div>
          </div>
        </div>
      </TooltipProvider>
    </BaseLayout>
  );
}
