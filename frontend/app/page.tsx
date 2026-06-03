"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Activity,
  BarChart3,
  Brain,
  Check,
  ChevronDown,
  Menu,
  TrendingUp,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const FEATURES = [
  {
    icon: Activity,
    title: "Real-Time Pose Detection",
    description:
      "Advanced computer vision tracks your body position frame by frame, identifying joints and movement patterns with sub-100ms latency.",
  },
  {
    icon: Brain,
    title: "AI Form Feedback",
    description:
      "Our neural model analyzes your technique against thousands of expert reps and delivers corrective cues the moment form breaks down.",
  },
  {
    icon: BarChart3,
    title: "Rep Counting & Analytics",
    description:
      "Automatic rep detection and velocity tracking so you always know your volume, tempo, and output without lifting a finger.",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    description:
      "Persistent workout history, strength curves, and weekly summaries give you a clear view of your improvements over time.",
  },
];

const STEPS = [
  {
    icon: UserPlus,
    step: "01",
    title: "Create Your Account",
    description:
      "Sign up for free in under 60 seconds — no credit card required to start training.",
  },
  {
    icon: Activity,
    step: "02",
    title: "Open the AI Trainer",
    description:
      "Launch the trainer, allow camera access, and position yourself in frame. The HUD appears instantly.",
  },
  {
    icon: Zap,
    step: "03",
    title: "Train With Live Coaching",
    description:
      "Start your set. The AI tracks every rep, scores your form, and speaks corrections in real time.",
  },
];

const FREE_FEATURES = [
  "Track workout sessions",
  "View progress dashboard",
  "Basic workout stats",
];

const PRO_FEATURES = [
  "Everything in Free",
  "Real-time AI pose detection",
  "Form feedback & corrections",
  "Advanced analytics",
  "Priority support",
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setOpen(false);
  };

  return (
    <nav
      data-ocid="landing.navbar"
      className={`fixed top-0 inset-x-0 z-50 transition-smooth ${
        scrolled
          ? "bg-card/80 backdrop-blur-lg border-b border-border"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 group"
            data-ocid="landing.logo_link"
          >
            <div className="relative w-8 h-8 flex items-center justify-center">
              <div className="absolute inset-0 rounded-lg bg-primary/20 animate-glow-pulse" />
              <Activity
                className="relative w-5 h-5 text-primary"
                strokeWidth={2.5}
              />
            </div>
            <span className="font-display font-bold text-lg text-foreground">
              AI <span className="text-primary">Gym</span> Trainer
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-8">
            {["features", "how-it-works", "pricing"].map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                className="text-sm font-body text-muted-foreground hover:text-foreground transition-colors capitalize cursor-pointer"
                data-ocid={`landing.nav_${id.split("-").join("_")}_link`}
              >
                {id === "how-it-works"
                  ? "How It Works"
                  : id.charAt(0).toUpperCase() + id.slice(1)}
              </button>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              asChild
              data-ocid="landing.login_button"
            >
              <Link href="/login">Login</Link>
            </Button>
            <Button
              size="sm"
              className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold shadow-glow-amber hover:shadow-glow-amber transition-smooth"
              asChild
              data-ocid="landing.get_started_button"
            >
              <Link href="/register">Get Started</Link>
            </Button>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation menu"
            data-ocid="landing.mobile_menu_toggle"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div
          className="md:hidden bg-card/95 backdrop-blur-lg border-b border-border px-4 pb-4 space-y-2"
          data-ocid="landing.mobile_menu"
        >
          {["features", "how-it-works", "pricing"].map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => scrollTo(id)}
              className="block w-full text-left py-2 text-sm text-muted-foreground hover:text-foreground transition-colors capitalize"
              data-ocid={`landing.mobile_nav_${id.replace("-", "_")}_link`}
            >
              {id === "how-it-works"
                ? "How It Works"
                : id.charAt(0).toUpperCase() + id.slice(1)}
            </button>
          ))}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" size="sm" asChild className="flex-1">
              <Link href="/login">Login</Link>
            </Button>
            <Button
              size="sm"
              className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
              asChild
            >
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
}

function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden bg-background"
    >
      {/* Ambient glow blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-3xl animate-float" />
        <div
          className="absolute bottom-1/3 right-1/4 w-64 h-64 rounded-full bg-accent/8 blur-3xl animate-float"
          style={{ animationDelay: "2s" }}
        />
        <div className="absolute top-1/2 right-1/3 w-48 h-48 rounded-full bg-primary/5 blur-2xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 grid lg:grid-cols-2 gap-12 items-center">
        {/* Left: text */}
        <div className="space-y-6 animate-fade-up">
          <Badge
            variant="outline"
            className="border-primary/50 text-primary bg-primary/10 font-body text-xs tracking-wider"
            data-ocid="landing.hero.badge"
          >
            ✦ Now with AI Pose Detection
          </Badge>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight text-foreground">
            Your Personal{" "}
            <span className="text-primary relative">
              AI Gym
              <span className="absolute -inset-1 bg-primary/10 blur-md rounded-lg -z-10" />
            </span>{" "}
            Coach
          </h1>

          <p className="font-body text-lg sm:text-xl text-muted-foreground max-w-lg leading-relaxed">
            Real-time AI form feedback, automatic rep counting, and personalized
            coaching delivered through your device camera. No human trainer
            needed.
          </p>

          <div className="flex flex-wrap gap-4">
            <Button
              size="lg"
              className="bg-accent text-accent-foreground hover:bg-accent/90 font-display font-semibold text-base px-8 shadow-glow-amber hover:shadow-glow-amber transition-smooth"
              asChild
              data-ocid="landing.hero.cta_primary"
            >
              <Link href="/register">Start for Free</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-primary/60 text-primary hover:bg-primary/10 font-display font-semibold text-base px-8 transition-smooth"
              asChild
              data-ocid="landing.hero.cta_secondary"
            >
              <Link href="/subscription">View Plans</Link>
            </Button>
          </div>

          {/* Social proof row */}
          <div className="flex items-center gap-6 pt-2">
            <div className="flex -space-x-2">
              {["🏋️", "🤸", "💪", "🧘"].map((emoji) => (
                <div
                  key={emoji}
                  className="w-8 h-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-sm"
                >
                  {emoji}
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              <span className="text-foreground font-semibold">2,400+</span>{" "}
              athletes training smarter
            </p>
          </div>
        </div>

        {/* Right: hero image */}
        <div
          className="relative flex justify-center items-center"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="relative w-full max-w-lg">
            {/* Glow ring */}
            <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-2xl animate-glow-pulse" />
            <img
              src="/assets/generated/hero-athlete.dim_900x700.jpg"
              alt="Athlete with AI pose detection overlay showing real-time form coaching"
              className="relative rounded-2xl w-full object-cover shadow-glow-cyan border border-primary/30"
              style={{ aspectRatio: "9/7" }}
            />
            {/* HUD overlay chips */}
            <div
              className="absolute top-4 right-4 hud-element px-3 py-1.5 text-xs font-mono flex items-center gap-2 animate-fade-up"
              style={{ animationDelay: "0.4s" }}
            >
              <span className="w-2 h-2 rounded-full bg-primary animate-glow-pulse" />
              POSE ACTIVE
            </div>
            <div
              className="absolute bottom-6 left-4 hud-element px-3 py-2 text-xs font-mono animate-fade-up"
              style={{ animationDelay: "0.6s" }}
            >
              <div className="text-accent font-bold text-base">12</div>
              <div className="text-muted-foreground">REPS</div>
            </div>
            <div
              className="absolute bottom-6 left-24 hud-element px-3 py-2 text-xs font-mono animate-fade-up"
              style={{ animationDelay: "0.7s" }}
            >
              <div className="text-primary font-bold text-base">96%</div>
              <div className="text-muted-foreground">FORM</div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        type="button"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-muted-foreground hover:text-primary transition-colors animate-float"
        onClick={() =>
          document
            .getElementById("features")
            ?.scrollIntoView({ behavior: "smooth" })
        }
        aria-label="Scroll to features"
        data-ocid="landing.scroll_indicator"
      >
        <span className="text-xs font-body">Explore</span>
        <div className="w-6 h-9 border border-current rounded-full flex items-start justify-center p-1">
          <div className="w-1 h-2 bg-current rounded-full animate-float" />
        </div>
        <ChevronDown className="w-4 h-4" />
      </button>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-16 animate-fade-up">
          <Badge
            variant="outline"
            className="border-primary/40 text-primary bg-primary/10 text-xs tracking-wider"
          >
            Features
          </Badge>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
            Everything You Need to{" "}
            <span className="text-primary">Train Smarter</span>
          </h2>
          <p className="font-body text-muted-foreground text-lg max-w-2xl mx-auto">
            Professional-grade coaching tools powered by state-of-the-art
            computer vision and AI.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, description }, i) => (
            <div
              key={title}
              className="group relative rounded-xl p-6 bg-card border border-border hover:border-primary/50 transition-smooth hover:shadow-glow-cyan animate-fade-up cursor-default"
              style={{ animationDelay: `${i * 0.1}s` }}
              data-ocid={`landing.feature.item.${i + 1}`}
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:animate-glow-pulse transition-smooth">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                {title}
              </h3>
              <p className="font-body text-sm text-muted-foreground leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-16 animate-fade-up">
          <Badge
            variant="outline"
            className="border-accent/40 text-accent bg-accent/10 text-xs tracking-wider"
          >
            How It Works
          </Badge>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
            Get Coaching in <span className="text-primary">3 Simple Steps</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connector line (desktop only) */}
          <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-px border-t border-dashed border-primary/30" />

          {STEPS.map(({ icon: Icon, step, title, description }, i) => (
            <div
              key={step}
              className="flex flex-col items-center text-center space-y-4 animate-fade-up"
              style={{ animationDelay: `${i * 0.15}s` }}
              data-ocid={`landing.step.item.${i + 1}`}
            >
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-card border border-border flex items-center justify-center shadow-glow-cyan">
                  <Icon className="w-9 h-9 text-primary" />
                </div>
                <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-display font-bold flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-muted-foreground tracking-widest">
                  STEP {step}
                </p>
                <h3 className="font-display text-xl font-semibold text-foreground">
                  {title}
                </h3>
                <p className="font-body text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingSection() {
  return (
    <section id="pricing" className="py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-16 animate-fade-up">
          <Badge
            variant="outline"
            className="border-primary/40 text-primary bg-primary/10 text-xs tracking-wider"
          >
            Pricing
          </Badge>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
            Simple, <span className="text-primary">Transparent</span> Pricing
          </h2>
          <p className="font-body text-muted-foreground text-lg">
            Start free. Upgrade when you&apos;re ready to unlock AI coaching.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* FREE */}
          <div
            className="rounded-2xl p-8 bg-card border border-border space-y-6 animate-fade-up"
            data-ocid="landing.pricing.free_card"
          >
            <div>
              <p className="font-display text-sm font-semibold text-muted-foreground uppercase tracking-widest">
                Free
              </p>
              <div className="flex items-end gap-1 mt-2">
                <span className="font-display text-5xl font-bold text-foreground">
                  $0
                </span>
                <span className="font-body text-muted-foreground mb-1">
                  /month
                </span>
              </div>
              <p className="font-body text-sm text-muted-foreground mt-1">
                No credit card required
              </p>
            </div>
            <ul className="space-y-3">
              {FREE_FEATURES.map((f) => (
                <li
                  key={f}
                  className="flex items-center gap-3 font-body text-sm text-foreground"
                >
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              variant="outline"
              className="w-full border-border hover:border-primary/50 hover:bg-primary/5 font-display font-semibold transition-smooth"
              asChild
              data-ocid="landing.pricing.free_cta"
            >
              <Link href="/register">Get Started Free</Link>
            </Button>
          </div>

          {/* PRO */}
          <div
            className="relative rounded-2xl p-8 bg-card border-2 border-primary shadow-glow-cyan animate-glow-pulse space-y-6 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
            data-ocid="landing.pricing.pro_card"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <Badge className="bg-primary text-primary-foreground font-display text-xs tracking-wider px-4">
                ✦ MOST POPULAR
              </Badge>
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-primary uppercase tracking-widest">
                Pro
              </p>
              <div className="flex items-end gap-1 mt-2">
                <span className="font-display text-5xl font-bold text-foreground">
                  $9.99
                </span>
                <span className="font-body text-muted-foreground mb-1">
                  /month
                </span>
              </div>
              <p className="font-body text-sm text-muted-foreground mt-1">
                Full AI coaching unlocked
              </p>
            </div>
            <ul className="space-y-3">
              {PRO_FEATURES.map((f) => (
                <li
                  key={f}
                  className="flex items-center gap-3 font-body text-sm text-foreground"
                >
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-display font-semibold shadow-glow-cyan hover:shadow-glow-cyan transition-smooth"
              asChild
              data-ocid="landing.pricing.pro_cta"
            >
              <Link href="/register">Upgrade to PRO</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer
      className="bg-card border-t border-border py-12"
      data-ocid="landing.footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-3 gap-8 items-center">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
              <Activity className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="font-display font-bold text-foreground text-sm">
                AI <span className="text-primary">Gym</span> Trainer
              </p>
              <p className="font-body text-xs text-muted-foreground">
                © {year}. Built with love using{" "}
              </p>
            </div>
          </div>

          {/* Nav links */}
          <div className="flex flex-wrap justify-center gap-6">
            {["Privacy Policy", "Terms of Service", "Contact"].map((label) => (
              <a
                key={label}
                href={`#${label.toLowerCase().replace(/ /g, "-")}`}
                className="font-body text-xs text-muted-foreground hover:text-foreground transition-colors"
                data-ocid={`landing.footer.${label.toLowerCase().replace(/ /g, "_")}_link`}
              >
                {label}
              </a>
            ))}
          </div>

          {/* Tagline */}
          <div className="sm:text-right">
            <p className="font-display text-sm font-semibold text-primary">
              Train Smarter. Not Harder.
            </p>
            <p className="font-body text-xs text-muted-foreground mt-1">
              AI-powered coaching for every athlete
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={heroRef}>
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <PricingSection />
      <Footer />
    </div>
  );
}
