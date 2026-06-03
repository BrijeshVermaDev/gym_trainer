import { cn } from "@/lib/utils";
import { Check, Lock, X } from "lucide-react";

interface FeatureItem {
  label: string;
  included: boolean;
  highlight?: boolean;
}

interface FeatureListProps {
  features: FeatureItem[];
  isMostPopular: boolean;
}

export function FeatureList({ features, isMostPopular }: FeatureListProps) {
  return (
    <ul className="space-y-2.5">
      {features.map((feature) => (
        <li
          key={feature.label}
          className={cn(
            "flex items-center gap-2.5 text-sm",
            feature.included ? "text-foreground" : "text-muted-foreground/60",
          )}
        >
          <span
            className={cn(
              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
              feature.included && isMostPopular
                ? "bg-primary/20 text-primary"
                : feature.included
                  ? "bg-muted text-muted-foreground"
                  : "bg-destructive/10 text-destructive/60",
            )}
          >
            {feature.included ? (
              <Check className="h-3 w-3" />
            ) : (
              <X className="h-3 w-3" />
            )}
          </span>
          <span className={cn(feature.highlight && "font-medium text-primary")}>
            {feature.label}
          </span>
          {!feature.included && (
            <Lock className="ml-auto h-3 w-3 text-muted-foreground/40" />
          )}
        </li>
      ))}
    </ul>
  );
}

export type { FeatureItem };
