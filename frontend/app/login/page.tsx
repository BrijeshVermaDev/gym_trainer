"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthCard } from "@/features/auth/AuthCard";
import { useAuth } from "@/features/auth/useAuth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

// -----------------------------
// ICON
// -----------------------------
function IIIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="22" fill="currentColor" opacity="0.15" />
      <path
        d="M24 8C15.163 8 8 15.163 8 24s7.163 16 16 16 16-7.163 16-16S32.837 8 24 8zm0 6a3 3 0 110 6 3 3 0 010-6zm0 24c-4.418 0-8-2-8-4.5s3.582-4.5 8-4.5 8 2 8 4.5-3.582 4.5-8 4.5z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function LoginPage() {
  const { loginAsync, isLoggingIn, isAuthenticated, loginWithFaceAsync } =
    useAuth();
  const router = useRouter();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // -----------------------------
  // STATE
  // -----------------------------
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [step, setStep] = useState<"email" | "auth">("email");
  const [authMode, setAuthMode] = useState<"password" | "face">("password");

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<File | null>(null);

  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );

  useEffect(() => {
    if (isAuthenticated) router.push("/dashboard");
  }, [isAuthenticated, router]);

  const startCamera = useCallback(async () => {
    if (authMode !== "face") return;
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });

      setStream(mediaStream);
    } catch (err) {
      toast.error("Camera access denied");
    }
  }, [authMode]);

  useEffect(() => {
    if (authMode !== "face") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    startCamera();
  }, [authMode, startCamera]);

  useEffect(() => {
    if (authMode !== "face") {
      stream?.getTracks().forEach((t) => t.stop());
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStream(null);
      return;
    }
  }, [authMode, stream]);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [stream]);

  const previewUrl = useMemo(() => {
    return capturedImage ? URL.createObjectURL(capturedImage) : null;
  }, [capturedImage]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function captureImage() {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );

    if (!blob) return;
    setCapturedImage(new File([blob], "face.png", { type: "image/png" }));
    toast.success("Face captured");
  }

  function validateEmail() {
    const next: { email?: string } = {};

    if (!email) next.email = "Email is required";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      next.email = "Enter a valid email address";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function validateAuth() {
    const next: { password?: string } = {};

    if (authMode === "password") {
      if (!password) next.password = "Password is required";
      else if (password.length < 6) next.password = "Minimum 6 characters";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    if (authMode === "password" && !validateAuth()) return;

    try {
      if (authMode === "password") {
        await loginAsync({ username: email, password });
      } else {
        await loginWithFaceAsync({ username: email, image: capturedImage! });
      }
    } catch {
      toast.error("Login failed", {
        description: "Check your credentials",
      });
    }
  }

  return (
    <AnimatePresence mode="wait">
      {/* ============================= */}
      {/* STEP 1: EMAIL */}
      {/* ============================= */}
      {step === "email" && (
        <motion.div
          key="email"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 30 }}
          transition={{ duration: 0.25 }}
        >
          <AuthCard
            title="Welcome back"
            subtitle="Enter your email to continue"
          >
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!validateEmail()) return;
                setStep("auth");
              }}
            >
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  onBlur={validateEmail}
                />
                {errors.email && (
                  <p className="text-xs text-red-400">{errors.email}</p>
                )}
              </div>

              <Button type="submit" className="w-full">
                Continue
              </Button>
            </form>
            {/* REGISTER */}
            <p className="text-center text-sm mt-6 opacity-70">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-blue-400">
                Sign up
              </Link>
            </p>
          </AuthCard>
        </motion.div>
      )}

      {/* ============================= */}
      {/* STEP 2: AUTH */}
      {/* ============================= */}
      {step === "auth" && (
        <motion.div
          key="auth"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
        >
          <AuthCard title="Login" subtitle={`Welcome ${email}`}>
            {/* ---------------- TAB SWITCH ---------------- */}
            <div className="flex gap-2 mb-4 relative">
              <motion.div
                className="absolute h-full w-1/2 bg-white/10 rounded"
                animate={{
                  x: authMode === "password" ? 0 : "100%",
                }}
                transition={{ duration: 0.2 }}
              />

              <button
                type="button"
                onClick={() => setAuthMode("password")}
                className="flex-1 py-2 text-sm relative z-10"
              >
                Password
              </button>

              <button
                type="button"
                onClick={() => setAuthMode("face")}
                className="flex-1 py-2 text-sm relative z-10"
              >
                Face ID
              </button>
            </div>

            {/* ---------------- FORM ---------------- */}
            <form onSubmit={handleLogin} className="space-y-4">
              {/* PASSWORD */}
              {authMode === "password" && (
                <>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    onBlur={validateAuth}
                  />

                  {errors.password && (
                    <p className="text-xs text-red-400">{errors.password}</p>
                  )}

                  <Button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full"
                  >
                    {isLoggingIn ? "Signing in..." : "Sign In"}
                  </Button>
                </>
              )}

              {/* FACE */}
              {authMode === "face" && (
                <>
                  {!capturedImage && (
                    <div className="border rounded overflow-hidden">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full rounded"
                      />
                    </div>
                  )}

                  {/* hidden canvas for capture */}
                  <canvas ref={canvasRef} className="hidden" />

                  {/* ================= CAPTURED IMAGE ================= */}
                  {capturedImage && (
                    <div className="border rounded overflow-hidden">
                      <Image
                        src={previewUrl!}
                        alt="captured face"
                        className="w-full rounded"
                        width={100}
                        height={100}
                      />
                    </div>
                  )}

                  {/* <Button type="submit" className="w-full">
                    Scan Face & Login
                  </Button> */}
                  {!capturedImage ? (
                    <Button onClick={captureImage} className="w-full">
                      📸 Capture Face
                    </Button>
                  ) : (
                    <div className="space-y-2">
                      <Button
                        className="w-full"
                        onClick={() => {
                          setCapturedImage(null);
                          startCamera();
                        }}
                      >
                        🔁 Retake
                      </Button>
                      <Button
                        type="submit"
                        disabled={isLoggingIn}
                        className="w-full"
                      >
                        {isLoggingIn ? "Signing in..." : "Sign In"}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </form>

            {/* BACK */}
            <button
              type="button"
              onClick={() => setStep("email")}
              className="text-xs mt-4 opacity-70"
            >
              ← Change email
            </button>

            {/* DIVIDER */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs opacity-60">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* INTERNET IDENTITY */}
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2"
              onClick={() => toast.info("Internet Identity coming soon")}
            >
              <IIIcon />
              Internet Identity
            </Button>

            {/* REGISTER */}
            <p className="text-center text-sm mt-6 opacity-70">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-blue-400">
                Sign up
              </Link>
            </p>
          </AuthCard>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
