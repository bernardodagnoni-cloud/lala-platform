"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { Translations } from "@/lib/i18n/translations";

function resolveErrorMessage(t: Translations, code: string | undefined) {
  const errors = t.auth.errors as Record<string, string>;
  return (code && errors[code]) || errors.server_error;
}

export default function ForgotPasswordPage() {
  const { t, locale } = useLanguage();
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    let res: Response;
    try {
      res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, locale }),
      });
    } catch {
      setError(t.auth.errors.server_error);
      setLoading(false);
      return;
    }

    const json = await res.json().catch(() => ({}));
    if (!res.ok) { setError(resolveErrorMessage(t, json.error_code)); setLoading(false); return; }
    setSent(true);
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">{t.auth.forgot.title}</CardTitle>
          <CardDescription>{t.auth.forgot.description}</CardDescription>
        </CardHeader>
        {sent ? (
          <>
            <CardContent>
              <div className="bg-green-50 text-green-800 text-sm rounded-md px-3 py-2">{t.auth.forgot.sent}</div>
            </CardContent>
            <CardFooter>
              <Link href="/auth/login" className="text-sm text-blue-600 hover:underline">{t.auth.forgot.backToLogin}</Link>
            </CardFooter>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-700 text-sm rounded-md px-3 py-2">{error}</div>
              )}
              <div className="space-y-1">
                <Label htmlFor="identifier">{t.auth.login.identifier}</Label>
                <Input
                  id="identifier"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t.auth.login.identifier}
                  required
                  autoComplete="username"
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t.auth.forgot.submitting : t.auth.forgot.submit}
              </Button>
              <Link href="/auth/login" className="text-sm text-blue-600 hover:underline">{t.auth.forgot.backToLogin}</Link>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}
