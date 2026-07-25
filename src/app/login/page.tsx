"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { loginAction } from "./actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AlertCircle, Loader2, Package, TrendingUp, ShieldCheck, BarChart3, Store } from "lucide-react";

const FEATURES = [
  {
    icon: <Package className="h-5 w-5" />,
    title: "Inventory Control",
    desc: "Real-time stock tracking across all products",
  },
  {
    icon: <TrendingUp className="h-5 w-5" />,
    title: "Sales Analytics",
    desc: "Visualize revenue trends & top performers",
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: "Role-based Access",
    desc: "Secure multi-user access for your team",
  },
  {
    icon: <BarChart3 className="h-5 w-5" />,
    title: "Smart Reports",
    desc: "Generate detailed reports in one click",
  },
];

interface LogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  className?: string;
}

function TindahanLogo({ size = "md", variant = "light", className = "" }: LogoProps) {
  const [imageError, setImageError] = useState(false);

  // Size mapping (maintaining aspect ratio ~ 1.5:1 for 1440x960)
  const dimensions = {
    sm: { width: 120, height: 80, imgClass: "h-10 w-auto" },
    md: { width: 160, height: 107, imgClass: "h-14 md:h-16 w-auto" },
    lg: { width: 220, height: 147, imgClass: "h-20 md:h-24 w-auto" },
  }[size];

  const textColor = variant === "dark" ? "text-white" : "text-foreground";
  const fallbackBg = variant === "dark" 
    ? "bg-white/10 text-white border-white/20" 
    : "bg-primary/10 text-primary border-primary/20";

  if (imageError) {
    return (
      <div className={`flex items-center gap-3 font-bold font-signature ${className}`}>
        <div className={`flex items-center justify-center rounded-xl p-2 border shadow-sm ${fallbackBg}`}>
          <Store className="h-6 w-6 shrink-0" />
        </div>
        <span className={`text-2xl md:text-3xl tracking-tight ${textColor}`}>Tindahan</span>
      </div>
    );
  }

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <Image
        src="/logo-tindahan.png"
        alt="Tindahan Logo"
        width={dimensions.width}
        height={dimensions.height}
        priority
        quality={95}
        className={`${dimensions.imgClass} object-contain transition-transform duration-300 hover:scale-105 drop-shadow-sm`}
        onError={() => setImageError(true)}
      />
    </div>
  );
}

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(
    async (_prev: { error: string } | undefined, formData: FormData) =>
      await loginAction(formData),
    undefined
  );

  return (
    <div className="min-h-screen flex">
      {/* ── Left Panel ── */}
      <div className="hidden lg:flex flex-col justify-between w-[52%] bg-foreground px-14 py-12 relative overflow-hidden">
        {/* Decorative grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right,#fff 1px,transparent 1px),linear-gradient(to bottom,#fff 1px,transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Glow blobs */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-blue-500/20 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-[140px]" />

        {/* Hero Top Logo Branding */}
        <div className="relative z-10 flex items-center gap-3">
          <TindahanLogo size="sm" variant="dark" />
        </div>

        {/* Hero copy */}
        <div className="relative z-10 space-y-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-white/70 backdrop-blur-sm border border-white/10">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Store Inventory Management System
            </div>
            <h1 className="text-4xl font-bold leading-tight text-white">
              Manage your store<br />
              <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                with confidence
              </span>
            </h1>
            <p className="text-base text-white/55 max-w-sm leading-relaxed">
              Everything you need to run a smarter, faster, and more profitable retail operation — all in one place.
            </p>
          </div>

          {/* Feature list */}
          <div className="grid grid-cols-2 gap-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="flex items-start gap-3 rounded-xl bg-white/5 p-3.5 border border-white/8 backdrop-blur-sm hover:bg-white/10 transition-colors"
              >
                <span className="mt-0.5 shrink-0 text-blue-400">{f.icon}</span>
                <div>
                  <div className="text-sm font-semibold text-white">{f.title}</div>
                  <div className="text-xs text-white/50 mt-0.5">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer quote */}
        <div className="relative z-10">
          <blockquote className="border-l-2 border-blue-400/50 pl-4">
            <p className="text-sm italic text-white/40">
              &quot;Tindahan has transformed how we manage our inventory — it&apos;s our single source of truth.&quot;
            </p>
            <footer className="mt-1.5 text-xs text-white/30">— Store Manager, Purok 3 Tubod Carmend DDN</footer>
          </blockquote>
        </div>
      </div>

      {/* ── Right Panel (Login Card Container) ── */}
      <div className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-[400px] space-y-8">

          {/* Prominent Logo Section */}
          <div className="flex flex-col items-center text-center space-y-2">
            <TindahanLogo size="lg" variant="light" />
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase pt-1">
              Store Inventory Management System
            </p>
          </div>

          {/* Form header */}
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">Welcome back</h2>
            <p className="text-sm text-muted-foreground">Sign in to your account to continue</p>
          </div>

          {/* Error */}
          {state?.error && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <p>{state.error}</p>
            </div>
          )}

          {/* Form */}
          <form action={formAction} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">
                Email address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="admin@tindahan.com"
                required
                disabled={isPending}
                className="h-11 bg-muted/40 border-border/60 focus-visible:ring-primary/30 focus-visible:bg-background transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                required
                disabled={isPending}
                className="h-11 bg-muted/40 border-border/60 focus-visible:ring-primary/30 focus-visible:bg-background transition-colors"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 text-sm font-semibold tracking-wide cursor-pointer"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>

          {/* Divider + Credentials hint */}
          <div className="space-y-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border/50" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-background px-3 text-xs text-muted-foreground">Default credentials</span>
              </div>
            </div>

            <div className="rounded-lg border border-border/60 bg-muted/30 px-4 py-3 text-center text-xs text-muted-foreground space-y-1">
              <p>
                <span className="font-medium text-foreground">admin@tindahan.com</span>
                {" / "}
                <span className="font-medium text-foreground">admin123</span>
              </p>
              <p className="text-[11px] text-muted-foreground/60">For demo purposes only. Build by: Charls Rebaja</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

