"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthCard } from "@/features/auth/AuthCard";
import { useAuth } from "@/features/auth/useAuth";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

interface FormErrors {
  displayName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  face_embedding?: string;
}

export default function RegisterPage() {
  const { registerAsync, isRegistering, isAuthenticated } = useAuth();
  const router = useRouter();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<File | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (isAuthenticated) router.push("/subscription");
  }, [isAuthenticated, router]);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });

      setStream(mediaStream);
    } catch {
      toast.error("Camera access denied");
    }
  }, []);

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

    const file = new File([blob], "face.png", { type: "image/png" });
    setCapturedImage(file);

    toast.success("Face captured");
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    startCamera();
  }, [startCamera]);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [stream]);

  const previewUrl = useMemo(() => {
    return capturedImage ? URL.createObjectURL(capturedImage) : null;
  }, [capturedImage]);

  useEffect(() => {
    return () => {
      if (capturedImage) URL.revokeObjectURL(capturedImage.name);
    };
  }, [capturedImage]);

  function validate(fields?: (keyof FormErrors)[]) {
    const all = fields ?? [
      "displayName",
      "email",
      "password",
      "confirmPassword",
      "face_embedding",
    ];
    const next = { ...errors };
    if (all.includes("face_embedding")) {
      if (!capturedImage) next.face_embedding = "Face embedding is required";
      else next.face_embedding = undefined;
    }
    if (all.includes("displayName"))
      next.displayName = !displayName.trim()
        ? "Display name is required"
        : undefined;
    if (all.includes("email")) {
      if (!email) next.email = "Email is required";
      else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
        next.email = "Enter a valid email";
      else next.email = undefined;
    }
    if (all.includes("password")) {
      if (!password) next.password = "Password is required";
      else if (password.length < 6) next.password = "Minimum 6 characters";
      else next.password = undefined;
    }
    if (all.includes("confirmPassword"))
      next.confirmPassword =
        confirmPassword !== password ? "Passwords do not match" : undefined;
    setErrors(next);
    return !Object.values(next).some(Boolean);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    try {
      await registerAsync({
        username: email,
        password,
        name: displayName.trim(),
        face_embedding: capturedImage!,
      });
    } catch (error) {
      toast.error((error as Error)?.message || "Registration failed");
    }
  }

  const inputStyle = (hasError: boolean) => ({
    background: "oklch(0.22 0.02 260)",
    borderColor: hasError ? "oklch(0.65 0.19 22)" : "oklch(0.32 0.025 260)",
    color: "oklch(0.92 0.01 260)",
  });

  return (
    <AuthCard
      title="Create your account"
      subtitle="Start your AI-powered fitness journey today"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="reg-name" style={{ color: "oklch(0.75 0.01 260)" }}>
            Display Name
          </Label>
          <Input
            id="reg-name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            onBlur={() => validate(["displayName"])}
            aria-invalid={!!errors.displayName}
            aria-describedby={errors.displayName ? "reg-name-error" : undefined}
            data-ocid="register.name_input"
            style={inputStyle(!!errors.displayName)}
            className="placeholder:text-muted-foreground focus:ring-1"
          />
          {errors.displayName && (
            <p
              id="reg-name-error"
              className="text-xs"
              style={{ color: "oklch(0.65 0.19 22)" }}
              data-ocid="register.name_field_error"
            >
              {errors.displayName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-email" style={{ color: "oklch(0.75 0.01 260)" }}>
            Email
          </Label>
          <Input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => validate(["email"])}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "reg-email-error" : undefined}
            data-ocid="register.email_input"
            style={inputStyle(!!errors.email)}
            className="placeholder:text-muted-foreground focus:ring-1"
          />
          {errors.email && (
            <p
              id="reg-email-error"
              className="text-xs"
              style={{ color: "oklch(0.65 0.19 22)" }}
              data-ocid="register.email_field_error"
            >
              {errors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="reg-password"
            style={{ color: "oklch(0.75 0.01 260)" }}
          >
            Password
          </Label>
          <Input
            id="reg-password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => validate(["password"])}
            aria-invalid={!!errors.password}
            aria-describedby={
              errors.password ? "reg-password-error" : undefined
            }
            data-ocid="register.password_input"
            style={inputStyle(!!errors.password)}
            className="placeholder:text-muted-foreground focus:ring-1"
          />
          {errors.password && (
            <p
              id="reg-password-error"
              className="text-xs"
              style={{ color: "oklch(0.65 0.19 22)" }}
              data-ocid="register.password_field_error"
            >
              {errors.password}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="reg-confirm"
            style={{ color: "oklch(0.75 0.01 260)" }}
          >
            Confirm Password
          </Label>
          <Input
            id="reg-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (errors.confirmPassword)
                setErrors((p) => ({ ...p, confirmPassword: undefined }));
            }}
            onBlur={() => validate(["confirmPassword"])}
            aria-invalid={!!errors.confirmPassword}
            aria-describedby={
              errors.confirmPassword ? "reg-confirm-error" : undefined
            }
            data-ocid="register.confirm_password_input"
            style={inputStyle(!!errors.confirmPassword)}
            className="placeholder:text-muted-foreground focus:ring-1"
          />
          {errors.confirmPassword && (
            <p
              id="reg-confirm-error"
              className="text-xs"
              style={{ color: "oklch(0.65 0.19 22)" }}
              data-ocid="register.confirm_field_error"
            >
              {errors.confirmPassword}
            </p>
          )}
        </div>
        <div className="mt-6 space-y-3">
          <div className="space-y-3">
            {!capturedImage ? (
              <div className="border rounded overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full"
                />
              </div>
            ) : (
              <div className="border rounded p-2 text-center">
                <Image
                  src={previewUrl!}
                  alt="captured face"
                  className="w-full rounded"
                  width={100}
                  height={100}
                />
              </div>
            )}
            {errors.face_embedding && (
              <p
                id="face-embedding-error"
                className="text-xs"
                style={{ color: "oklch(0.65 0.19 22)" }}
              >
                {errors.face_embedding}
              </p>
            )}

            <canvas ref={canvasRef} className="hidden" />

            {!capturedImage ? (
              <Button type="button" className="w-full" onClick={captureImage}>
                📸 Capture Face
              </Button>
            ) : (
              <Button
                type="button"
                className="w-full"
                onClick={() => {
                  setCapturedImage(null);
                  startCamera();
                }}
              >
                Retake
              </Button>
            )}
          </div>
        </div>

        <Button
          type="submit"
          disabled={isRegistering}
          className="w-full font-semibold mt-2 transition-all duration-200"
          style={{
            background: isRegistering
              ? "oklch(0.45 0.12 200)"
              : "linear-gradient(135deg, oklch(0.72 0.2 200), oklch(0.62 0.22 210))",
            color: "oklch(0.1 0.01 260)",
            boxShadow: isRegistering
              ? "none"
              : "0 0 20px oklch(0.72 0.2 200 / 0.35), 0 4px 12px oklch(0.05 0.01 260 / 0.4)",
          }}
          data-ocid="register.submit_button"
        >
          {isRegistering ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
              Creating account…
            </span>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <p
        className="text-center text-sm mt-6"
        style={{ color: "oklch(0.5 0.01 260)" }}
      >
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium transition-colors hover:opacity-80"
          style={{ color: "oklch(0.72 0.2 200)" }}
          data-ocid="register.login_link"
        >
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
