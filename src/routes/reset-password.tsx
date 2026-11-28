import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { pageHead } from "@/lib/matching";
export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("Set a new password", "Securely reset your InternMatch account password."),
  component: Reset,
});
function Reset() {
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setValid(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery");
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setMessage(error ? error.message : "Password updated. You can now sign in.");
    setBusy(false);
  }
  return (
    <>
      <SiteHeader />
      <main className="small-page">
        <h1>Set a new password</h1>
        {valid ? (
          <form onSubmit={submit} className="form-stack">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button disabled={busy}>Update password</Button>
            <p role="status">{message}</p>
          </form>
        ) : (
          <p>Open the password reset link from your email to continue.</p>
        )}
        <Button asChild variant="link">
          <Link to="/auth">Back to sign in</Link>
        </Button>
      </main>
    </>
  );
}
