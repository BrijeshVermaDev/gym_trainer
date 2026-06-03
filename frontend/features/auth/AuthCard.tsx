import { Badge } from "@/components/ui/badge";
import { Zap } from "lucide-react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface AuthCardProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export function AuthCard({ children, title, subtitle }: AuthCardProps) {
  return (
    <div
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 80% 60% at 60% 40%, oklch(0.25 0.08 220 / 0.6) 0%, oklch(0.10 0.02 260) 70%)",
      }}
    >
      {/* background image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{
          backgroundImage: "url('/assets/generated/auth-bg.dim_1200x900.jpg')",
        }}
        aria-hidden="true"
      />

      {/* animated glow orbs */}
      <div
        className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full pointer-events-none animate-pulse"
        style={{
          background:
            "radial-gradient(circle, oklch(0.72 0.2 200 / 0.15) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="absolute bottom-1/3 right-1/4 w-56 h-56 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.68 0.18 50 / 0.12) 0%, transparent 70%)",
          animation: "pulse 3s ease-in-out infinite 1.5s",
        }}
        aria-hidden="true"
      />

      {/* grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage:
            "linear-gradient(oklch(0.72 0.2 200) 1px, transparent 1px), linear-gradient(90deg, oklch(0.72 0.2 200) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md px-4 py-8">
        {/* Brand header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center mb-8 gap-2"
        >
          <div className="flex items-center gap-2">
            <div
              className="flex items-center justify-center w-10 h-10 rounded-xl"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.72 0.2 200), oklch(0.68 0.18 50))",
                boxShadow: "0 0 20px oklch(0.72 0.2 200 / 0.5)",
              }}
            >
              <Zap className="w-5 h-5 text-black" fill="black" />
            </div>
            <span
              className="text-2xl font-bold tracking-tight font-display"
              style={{ color: "oklch(0.95 0.01 260)" }}
            >
              AI Gym Trainer
            </span>
          </div>
          <p className="text-sm" style={{ color: "oklch(0.55 0.01 260)" }}>
            Train smarter with AI
          </p>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="rounded-2xl border p-8"
          style={{
            background: "oklch(0.18 0.025 260 / 0.92)",
            borderColor: "oklch(0.28 0.02 260)",
            backdropFilter: "blur(20px)",
            boxShadow:
              "0 24px 48px oklch(0.05 0.01 260 / 0.6), inset 0 1px 0 oklch(0.4 0.03 260 / 0.3)",
          }}
        >
          <div className="mb-6">
            <h1
              className="text-2xl font-bold font-display"
              style={{ color: "oklch(0.95 0.01 260)" }}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                className="text-sm mt-1"
                style={{ color: "oklch(0.55 0.01 260)" }}
              >
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </motion.div>
      </div>
    </div>
  );
}
