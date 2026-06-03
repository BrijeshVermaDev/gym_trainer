"use client";

import { BaseLayout } from "@/components/BaseLayout";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckoutModal } from "@/features/subscription/CheckoutModal";
import { PlanCard } from "@/features/subscription/PlanCard";
import { useGetPlans } from "@/features/subscription/usePlan";
import {
  useCancelSubscription,
  useGetUserSubscription,
  useUpgradeSubscription,
} from "@/features/subscription/useSubscription";
import { useAuthStore } from "@/stores/authStore";
import { SubscribePayload } from "@/types/subscription";
import { CalendarDays, Shield, Zap } from "lucide-react";
import { useState } from "react";

function daysRemaining(expiryDate: Date | null): number {
  if (!expiryDate) return 0;
  const date = new Date(expiryDate);
  return Math.max(
    0,
    Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
  );
}

export default function SubscriptionPage() {
  const { currentUser, isPaidPlan } = useAuthStore();
  const { data: plans } = useGetPlans();
  const { data: subscription } = useGetUserSubscription();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutPlanId, setCheckoutPlanId] = useState<string | null>(null);

  const upgradeSubscription = useUpgradeSubscription();
  const cancelSubscription = useCancelSubscription();

  const isPro = isPaidPlan;
  const expiryDate = subscription?.subscription_expiry_date ?? null;
  const days = daysRemaining(expiryDate);

  async function handleCheckoutSuccess(payload: SubscribePayload) {
    await upgradeSubscription.mutateAsync(payload);
    setCheckoutOpen(false);
  }

  return (
    <BaseLayout>
      <div
        className="mx-auto max-w-4xl space-y-8"
        data-ocid="subscription.page"
      >
        {/* Header */}
        <div className="space-y-1">
          <h2 className="font-display text-3xl font-bold text-foreground">
            Choose Your Plan
          </h2>
          <p className="text-muted-foreground">
            Unlock your full potential with the PRO plan
          </p>
        </div>

        {/* Current plan status bar */}
        <Card
          className="border-border bg-card"
          data-ocid="subscription.status_card"
        >
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  isPro ? "bg-primary/15" : "bg-muted"
                }`}
              >
                {isPro ? (
                  <Zap className="h-5 w-5 text-primary" />
                ) : (
                  <Shield className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-display font-semibold text-foreground">
                    {currentUser?.plan?.name.toUpperCase()} PLAN
                  </p>
                  <Badge
                    variant={isPro ? "default" : "secondary"}
                    className={isPro ? "glow-cyan text-xs" : "text-xs"}
                    data-ocid="subscription.plan_badge"
                  >
                    {currentUser?.plan?.subscription_status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {isPro && expiryDate
                    ? `Renews ${new Date(expiryDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`
                    : "Free forever \u2014 upgrade to unlock full features"}
                </p>
              </div>
            </div>

            {/* Renewal countdown for PRO */}
            {isPro && expiryDate && (
              <div
                className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-4 py-2"
                data-ocid="subscription.renewal_info"
              >
                <CalendarDays className="h-4 w-4 text-primary" />
                <div className="text-right">
                  <p className="font-display text-lg font-bold text-primary">
                    {days}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    days remaining
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Plan cards */}
        <div className="grid gap-6 sm:grid-cols-2">
          {plans?.map((plan) => {
            return (
              <PlanCard
                key={plan.id}
                planName={plan.plan_name}
                price={plan.price}
                priceNote={`/ ${plan.interval}s`}
                description={plan.description}
                features={plan.features}
                isCurrentPlan={plan.id === currentUser?.plan?.plan_id}
                isMostPopular={plan.is_most_popular}
                ctaLabel="Upgrade to PRO"
                ctaVariant="default"
                onCtaClick={() => {
                  setCheckoutOpen(true);
                  setCheckoutPlanId(plan.id);
                }}
              />
            );
          })}
        </div>

        {/* Cancellation section \u2014 PRO only */}
        {isPro && plans?.length && (
          <>
            <Separator />
            <div
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              data-ocid="subscription.cancel_section"
            >
              <div>
                <p className="font-display font-semibold text-foreground">
                  Cancel Subscription
                </p>
                <p className="text-sm text-muted-foreground">
                  You&apos;ll keep PRO access until your billing period ends.
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="border-destructive/40 text-destructive hover:bg-destructive/10 sm:shrink-0"
                    data-ocid="subscription.cancel_button"
                  >
                    Cancel Plan
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent data-ocid="subscription.cancel_dialog">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-display">
                      Cancel PRO Subscription?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      You&apos;ll be downgraded to the FREE plan. AI Trainer,
                      Voice Assistant, and Chat will be unavailable. This cannot
                      be undone without re-subscribing.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel data-ocid="subscription.cancel_dialog_cancel">
                      Keep PRO
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => cancelSubscription.mutate()}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      data-ocid="subscription.cancel_confirm_button"
                    >
                      {cancelSubscription.isPending
                        ? "Cancelling..."
                        : "Yes, Cancel Plan"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </>
        )}

        {/* Checkout modal */}
        <CheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          onSuccess={(discountCode: string) =>
            handleCheckoutSuccess({
              user_id: currentUser?.user_id ?? "",
              plan_id: checkoutPlanId ?? "",
              coupon: discountCode ?? "",
            })
          }
        />
      </div>
    </BaseLayout>
  );
}
