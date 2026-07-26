import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — StudyAI" },
      { name: "description", content: "Log in to StudyAI and continue learning." },
      { property: "og:title", content: "Log in — StudyAI" },
      { property: "og:description", content: "Log in to StudyAI." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setUnconfirmedEmail(null);
    try {
      const form = new FormData(e.target as HTMLFormElement);
      const email = String(form.get("email") ?? "");
      const password = String(form.get("password") ?? "");
      console.log("login payload (email,password-empty?):", { email, password: password ? "***" : "(empty)" });

      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      console.log("supabase.auth.signInWithPassword ->", { data, error });

      if (error) {
        // handle email not confirmed explicitly
        if ((error as any)?.code === "email_not_confirmed" || /not confirmed/i.test(error.message ?? "")) {
          setUnconfirmedEmail(email);
          setErrorMessage("Email not confirmed. Check your inbox (and spam) for the confirmation link.");
          return;
        }
        setErrorMessage(error.message ?? "Login error");
        return;
      }

      window.location.href = "/dashboard";
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue your study session.">
      {errorMessage && (
        <div className="mb-4 rounded-md bg-yellow-50 p-3 text-sm text-foreground-700">
          <div>{errorMessage}</div>
          {unconfirmedEmail && (
            <div className="mt-2">
              <div>Didn't get the email? Check spam or use the Supabase Dashboard → Authentication → Users → find user → Resend confirmation.</div>
            </div>
          )}
        </div>
      )}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="you@school.edu" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <Button type="submit" className="w-full rounded-xl" size="lg" disabled={loading}>
          {loading ? "Logging in..." : "Log in"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">Sign up</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
