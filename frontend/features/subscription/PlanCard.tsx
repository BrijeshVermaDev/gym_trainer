import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CheckCircle2, Loader2, Star, Zap } from "lucide-react";
import type { FeatureItem } from "./FeatureList";
import { FeatureList } from "./FeatureList";

interface PlanCardProps {
  planName: string;
  price: number;
  priceNote: string;
  description: string;
  features: FeatureItem[];
  isCurrentPlan: boolean;
  isMostPopular: boolean;
  ctaLabel?: string;
  ctaVariant?: "default" | "outline" | "ghost";
  onCtaClick?: () => void;
  ctaLoading?: boolean;
}

export function PlanCard({
  planName,
  price,
  priceNote,
  description,
  features,
  isCurrentPlan,
  isMostPopular,
  ctaLabel,
  ctaVariant = "default",
  onCtaClick,
  ctaLoading = false,
}: PlanCardProps) {
  return (
    <Card
      className={cn(
        "relative flex flex-col overflow-hidden transition-smooth",
        isMostPopular ? "border-primary/40 bg-card" : "border-border bg-card",
        isMostPopular && "glow-cyan ring-1 ring-primary/50",
        isMostPopular && "ring-1 ring-primary/20",
      )}
      data-ocid={`subscription.${planName.toLowerCase()}_plan_card`}
    >
      {/* Top accent bar */}
      {isMostPopular && (
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent" />
      )}

      <CardHeader className="pb-4 pt-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {isMostPopular ? (
                <Zap className="h-5 w-5 text-primary" />
              ) : (
                <Star className="h-5 w-5 text-muted-foreground" />
              )}
              <h3
                className={cn(
                  "font-display text-xl font-bold",
                  isMostPopular ? "text-primary" : "text-foreground",
                )}
              >
                {planName}
              </h3>
            </div>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            {isCurrentPlan && (
              <Badge
                variant="secondary"
                className="flex items-center gap-1 border-primary/30 bg-primary/10 text-primary"
                data-ocid={`subscription.${planName.toLowerCase()}_current_badge`}
              >
                <CheckCircle2 className="h-3 w-3" />
                Current
              </Badge>
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className="mt-4 flex items-baseline gap-1">
          <span
            className={cn(
              "font-display text-4xl font-bold",
              isMostPopular ? "text-foreground" : "text-foreground",
            )}
          >
            {"$" + price.toFixed(2)}
          </span>
          <span className="text-sm text-muted-foreground">{priceNote}</span>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-6 pb-6">
        <FeatureList features={features} isMostPopular={isMostPopular} />

        {ctaLabel && Number(price) > 0 && (
          <div className="mt-auto">
            <Button
              type="button"
              variant={ctaVariant}
              className={cn("w-full", isMostPopular && "glow-cyan")}
              onClick={onCtaClick}
              disabled={ctaLoading || isCurrentPlan}
              data-ocid={`subscription.${planName.toLowerCase()}_cta_button`}
            >
              {ctaLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : isCurrentPlan ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Current Plan
                </>
              ) : (
                <>
                  {isMostPopular && <Zap className="mr-2 h-4 w-4" />}
                  {ctaLabel}
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
