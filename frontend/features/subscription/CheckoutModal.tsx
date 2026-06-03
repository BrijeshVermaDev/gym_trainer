"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Loader2, Zap } from "lucide-react";
import { SubmitEvent, useState } from "react";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (discountCode: string) => Promise<void>;
}

export function CheckoutModal({
  open,
  onClose,
  onSuccess,
}: CheckoutModalProps) {
  const [discountCode, setDiscountCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();

    setErrors({});
    setIsLoading(true);
    try {
      await onSuccess(discountCode);
    } finally {
      setIsLoading(false);
    }
    onClose();
    setDiscountCode("");
  }

  function handleClose() {
    if (!isLoading) onClose();
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md" data-ocid="checkout.dialog">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Upgrade to PRO
          </DialogTitle>
          <DialogDescription>
            Unlock AI Trainer, Voice Assistant, and Chat — $19/month
          </DialogDescription>
        </DialogHeader>

        {/* Order summary */}
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">PRO Plan</span>
            <span className="font-semibold text-foreground">
              $19.00 / month
            </span>
          </div>
          <div className="flex items-center justify-between text-sm mt-1">
            <span className="text-muted-foreground">Billed today</span>
            <span className="font-display text-lg font-bold text-primary">
              $19.00
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Subscription auto-renews monthly. Cancel anytime.
          </p>
        </div>

        <Separator />

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          data-ocid="checkout.form"
        >
          <div className="space-y-1.5">
            <Label htmlFor="discountCode">Discount Code</Label>
            <Input
              id="discountCode"
              placeholder="Enter your discount code"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              onBlur={() => {
                if (!discountCode.trim())
                  setErrors((prev) => ({
                    ...prev,
                    discountCode: "Discount code is required",
                  }));
                else
                  setErrors((prev) => {
                    const n = { ...prev };
                    n.discountCode = undefined;
                    return n;
                  });
              }}
              disabled={isLoading}
              data-ocid="checkout.discount_code_input"
              className={cn(errors.discountCode && "border-destructive")}
            />
            {errors.cardName && (
              <p
                className="text-xs text-destructive"
                data-ocid="checkout.discount_code_field_error"
              >
                {errors.discountCode}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleClose}
              disabled={isLoading}
              data-ocid="checkout.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 glow-cyan"
              disabled={isLoading}
              data-ocid="checkout.submit_button"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Zap className="mr-2 h-4 w-4" />
                  Pay $19.00
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
