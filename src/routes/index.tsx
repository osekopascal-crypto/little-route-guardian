import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Presentation,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Brand } from "@/components/brand";
import { Environment } from "@/components/environment";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { roleHome, useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign In — School Transport" },
      {
        name: "description",
        content:
          "Secure sign in for school transport: administrators, bus attendants and parents.",
      },
      { property: "og:title", content: "Sign In — School Transport" },
      {
        property: "og:description",
        content: "Secure sign in for school administrators, bus attendants and parents.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { state, profile, signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [presenter, setPresenter] = useState(false);

  // Session restoration: an already-signed-in visitor goes straight to their area.
  useEffect(() => {
    if (state === "ready" && profile) {
      void navigate({ to: roleHome[profile.role], replace: true });
    }
  }, [state, profile, navigate]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await signIn(email.trim(), password);
    setSubmitting(false);
    if (result.error) setError(result.error);
  }

  const busy = submitting || state === "loading";

  return (
    <div className="atmosphere relative grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <Environment />

      {/* Brand panel */}
      <section className="relative hidden flex-col justify-center gap-12 overflow-hidden p-12 lg:flex xl:p-16">
        <Brand size="lg" />
        <div className="max-w-lg">
          <p className="type-label text-primary">Premium school mobility platform</p>
          <h2 className="type-display mt-5 text-chrome">
            Smart transport.
            <br />
            <span className="text-holo">Safer journeys.</span>
          </h2>
          <p className="type-body mt-6 text-muted-foreground">
            The intelligent platform connecting schools, parents and transport teams across
            Kiambu, Ruiru, Kikuyu and beyond — with every school's data strictly its own.
          </p>
          <div aria-hidden="true" className="route-line mt-8 w-56" />
          <ul className="mt-8 grid gap-2.5">
            {[
              "School-isolated data by design",
              "Role-aware access for admins, attendants and parents",
              "Calm, real-time reassurance for families",
            ].map((item) => (
              <li
                key={item}
                className="glass-soft silk type-body-sm flex items-center gap-3 px-4 py-3 text-foreground"
              >
                <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="type-meta absolute bottom-12 left-12 text-muted-foreground xl:left-16">
          Powered by <span className="font-display font-semibold text-foreground">Pasco Labs</span>{" "}
          · Building digital solutions that move Africa forward.
        </p>
      </section>

      {/* Form panel */}
      <section className="relative flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="animate-rise w-full max-w-sm">
          <div className="lg:hidden">
            <Brand size="md" />
          </div>

          <div className="mt-9 lg:mt-0">
            <p className="type-label text-primary">Welcome back</p>
            <h1 className="type-h1 mt-3 text-chrome">Your workspace awaits.</h1>
            <p className="type-body-sm mt-2.5 text-muted-foreground">
              Sign in to continue to your school transport workspace.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="glass-elevated silk crest edge-lit mt-7 space-y-5 p-6 sm:p-7"
          >
            <div className="space-y-2">
              <Label htmlFor="email" className="type-label text-muted-foreground">
                Email address
              </Label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@school.ac.ke"
                  className="min-h-12 rounded-xl bg-surface-1/70 pl-11 transition-shadow duration-200 focus-visible:shadow-glow-primary"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="type-label text-muted-foreground">
                Password
              </Label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="min-h-12 rounded-xl bg-surface-1/70 pl-11 pr-11 transition-shadow duration-200 focus-visible:shadow-glow-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="type-body-sm flex items-start gap-2 rounded-xl border border-destructive/35 bg-destructive/12 px-3 py-2.5 text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={busy}
              className="type-button sheen min-h-13 w-full gap-2 rounded-xl"
            >
              {busy ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </Button>

            <p className="type-caption text-center text-muted-foreground">
              Need help? Contact your school administrator.
            </p>
          </form>

          <div className="mt-5 text-center">
            <button
              type="button"
              aria-expanded={presenter}
              onClick={() => setPresenter((v) => !v)}
              className="type-meta inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-muted-foreground/70 transition-colors hover:text-foreground"
            >
              <Presentation className="size-3.5" aria-hidden="true" />
              Presenter mode
              <ChevronDown
                className={`size-3.5 transition-transform ${presenter ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>

          {presenter && (
            <div className="glass-soft silk animate-rise mt-3 space-y-2 p-4">
              <p className="type-caption text-center text-muted-foreground">
                Demonstration school · sample data only
              </p>
              <div className="grid grid-cols-3 gap-2">
                {([
                  ["Admin", "admin.a@demo.test"],
                  ["Attendant", "attendant.a@demo.test"],
                  ["Parent", "parent.a@demo.test"],
                ] as const).map(([label, demo]) => (
                  <Button
                    key={demo}
                    type="button"
                    variant="outline"
                    disabled={busy}
                    className="type-button min-h-11 rounded-xl"
                    onClick={async () => {
                      setError(null);
                      setSubmitting(true);
                      const r = await signIn(demo, "Passw0rd!Demo");
                      setSubmitting(false);
                      if (r.error) setError(r.error);
                    }}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <p className="type-meta mt-6 flex items-center justify-center gap-2 text-center text-muted-foreground lg:hidden">
            Powered by{" "}
            <span className="font-display font-semibold text-foreground">Pasco Labs</span>
          </p>
        </div>
      </section>
    </div>
  );
}
