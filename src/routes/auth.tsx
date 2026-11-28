import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ArrowRight, GraduationCap, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader, Footer } from "@/components/site-header";
import { useAccount } from "@/components/account-provider";
import { pageHead } from "@/lib/matching";
export const Route = createFileRoute("/auth")({
  head: () =>
    pageHead(
      "Your journey starts here",
      "Create your free InternMatch account or sign in to discover personalized internship recommendations.",
    ),
  component: Auth,
});
function Auth() {
  const [mode, setMode] = useState<"signup" | "login" | "forgot">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const { user } = useAccount();
  useEffect(() => {
    if (user) navigate({ to: "/profile" });
  }, [user, navigate]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const valid = z.email().max(255).safeParse(email.trim());
    if (!valid.success) {
      setError("Enter a valid email address.");
      return;
    }
    if (mode !== "forgot" && password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "forgot") {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (err) throw err;
        setMessage("Check your email for a password reset link.");
      } else if (mode === "signup") {
        const { error: err, data } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (err) throw err;
        if (!data.session)
          setMessage(
            "Check your email to confirm your account, then sign in to complete your profile.",
          );
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) throw err;
        await navigate({ to: "/profile" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  function switchMode(next: typeof mode) {
    setMode(next);
    setError("");
    setMessage("");
  }
  return (
    <>
      <SiteHeader />
      <main className="auth-layout">
        <div className="auth-intro">
          <span className="section-kicker">YOUR FIRST STEP STARTS HERE</span>
          <h1>
            A little direction.
            <br />
            <span className="text-primary">A lot of possibility.</span>
          </h1>
          <p>
            Find an internship that feels like the right next step—not just another application.
          </p>
          <div className="auth-quote">
            <GraduationCap />
            <p>
              For the curious. The ambitious.
              <br />
              The just-getting-started.
            </p>
          </div>
        </div>
        <section className="auth-panel">
          <div className="auth-tabs">
            <Button
              variant={mode === "signup" ? "secondary" : "ghost"}
              onClick={() => switchMode("signup")}
            >
              Create account
            </Button>
            <Button
              variant={mode === "login" ? "secondary" : "ghost"}
              onClick={() => switchMode("login")}
            >
              Log in
            </Button>
          </div>
          <h2>
            {mode === "signup"
              ? "Let’s find your match."
              : mode === "login"
                ? "Good to see you again."
                : "Reset your password."}
          </h2>
          <p className="text-muted-foreground">
            {mode === "signup"
              ? "Your next chapter is one step away."
              : mode === "login"
                ? "Your opportunities are waiting."
                : "We’ll send you a secure reset link."}
          </p>
          <form onSubmit={submit} className="form-stack">
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                required
                maxLength={255}
              />
            </div>
            {mode !== "forgot" && (
              <div>
                <Label htmlFor="password">Password</Label>
                <div className="password-field">
                  <Input
                    id="password"
                    type={visible ? "text" : "password"}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    minLength={8}
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={visible ? "Hide password" : "Show password"}
                    onClick={() => setVisible(!visible)}
                  >
                    {visible ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </div>
            )}
            {mode === "login" && (
              <Button
                type="button"
                variant="link"
                className="self-end"
                onClick={() => switchMode("forgot")}
              >
                Forgot password?
              </Button>
            )}
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            {message && (
              <p className="form-success" role="status">
                <CheckCircle2 />
                {message}
              </p>
            )}
            <Button type="submit" variant="hero" size="lg" disabled={loading}>
              {loading
                ? "Please wait…"
                : mode === "signup"
                  ? "Create my account"
                  : mode === "login"
                    ? "Log in"
                    : "Send reset link"}
              <ArrowRight />
            </Button>
          </form>
          <p className="auth-footnote">Free for students. Built for your next step.</p>
          <Button asChild variant="link" className="w-full">
            <Link to="/dashboard">
              Just looking? Explore sample internships <ArrowRight />
            </Link>
          </Button>
        </section>
      </main>
      <Footer />
    </>
  );
}
