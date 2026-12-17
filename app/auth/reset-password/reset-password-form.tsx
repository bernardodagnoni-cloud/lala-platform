"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function ResetPasswordForm({ tokenHash }: { tokenHash: string | null }) {
  const router = useRouter();
  const t = useT();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [linkInvalid, setLinkInvalid] = useState(!tokenHash);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) { setError(t.auth.activate.errorPasswordMismatch); return; }
    if (password.length < 8) { setError(t.auth.errors.invalid_password); return; }
    setLoading(true);
    setError(null);

    const supabase = createClient();
    // The one-time token is only redeemed here, on submit — not on page load —
    // so email link scanners that prefetch the URL can't burn it.
    const { error: verifyError } = await supabase.auth.verifyOtp({ type: "recovery", token_hash: tokenHash! });
    if (verifyError) {
      console.error(`[auth/reset-password] verifyOtp failed: ${verifyError.code} ${verifyError.message}`);
      setLinkInvalid(true);
      setLoading(false);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      console.error(`[auth/reset-password] updateUser failed: ${updateError.code} ${updateError.message}`);
      setError(t.auth.errors.server_error);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">{t.auth.reset.title}</CardTitle>
          <CardDescription>{t.auth.reset.description}</CardDescription>
        </CardHeader>
        {linkInvalid ? (
          <>
            <CardContent>
              <div className="bg-red-50 text-red-700 text-sm rounded-md px-3 py-2">{t.auth.reset.invalidLink}</div>
            </CardContent>
            <CardFooter>
              <Link href="/auth/forgot-password" className="text-sm text-blue-600 hover:underline">{t.auth.reset.requestNew}</Link>
            </CardFooter>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-700 text-sm rounded-md px-3 py-2">{error}</div>
              )}
              <div className="space-y-1">
                <Label htmlFor="password">{t.auth.reset.password}</Label>
                <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="confirm">{t.auth.reset.confirmPassword}</Label>
                <PasswordInput id="confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t.auth.reset.submitting : t.auth.reset.submit}
              </Button>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}
