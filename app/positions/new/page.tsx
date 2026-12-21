"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/components/language-provider";
import { PositionForm, type PositionFormValues } from "@/components/position-form";
import { Button } from "@/components/ui/button";
import { GoldStar, BlueSparkle } from "@/components/brand-icons";

export default function NewPositionPage() {
  const router = useRouter();
  const t = useT();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit({ title, description, requirements, location, opportunityType, workModality, affirmativeAction }: PositionFormValues) {
    setSaving(true);
    setError(null);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/auth/login"); return; }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, approved")
      .eq("user_id", user.id)
      .single();

    if (!profile) { setError(t.positionsNew.errorProfileNotFound); setSaving(false); return; }
    if (!profile.approved) { setError(t.positionsNew.errorPendingApproval); setSaving(false); return; }

    const { error } = await supabase.from("positions").insert({
      company_profile_id: profile.id,
      title,
      description,
      requirements,
      location: location || null,
      opportunity_type: opportunityType,
      work_modality: workModality || null,
      affirmative_action: affirmativeAction,
      is_active: true,
    });

    if (error) {
      console.error(`[positions/new] insert failed: ${error.code} ${error.message}`);
      setError(t.positionsNew.errorSaveFailed); setSaving(false); return;
    }

    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-blue-950 px-6 py-4 flex items-center justify-between relative overflow-hidden">
        <GoldStar className="absolute -top-5 right-36 w-20 h-20 opacity-[0.08] rotate-12 pointer-events-none select-none" />
        <BlueSparkle className="absolute -bottom-5 right-4 w-16 h-16 opacity-[0.22] pointer-events-none select-none" />
        <Link href="/" className="flex items-center gap-2 font-brand text-xl text-white">
          <Image src="/lala-logo.png" alt="LALA" width={32} height={32} className="rounded-sm" />
          {t.common.lalaPlatform}
        </Link>
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="text-white hover:bg-blue-900">{t.profileEdit.backToDashboard}</Button>
        </Link>
      </nav>
      <div className="h-1 w-full" style={{background: "linear-gradient(to right, #1e3a8a, #3C35DE, #FFC200)"}} />
      <div className="p-4">
      <div className="max-w-2xl mx-auto">
        <PositionForm onSubmit={handleSubmit} saving={saving} error={error} />
      </div>
      </div>
    </div>
  );
}
