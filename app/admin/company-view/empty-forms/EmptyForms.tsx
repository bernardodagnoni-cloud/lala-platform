"use client";

import { useState } from "react";
import { useT } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CompanyProfileFields, type CompanyProfileValues } from "@/components/company-profile-fields";
import { PositionForm } from "@/components/position-form";

const PREVIEW_NOTICE = "Admin preview: you can type in this form, but nothing is saved.";

// The two forms a brand-new company fills in, rendered empty and with saving disabled.
export default function EmptyForms() {
  const t = useT();
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState<CompanyProfileValues>({});

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Step 1</p>
          <h2 className="text-lg font-semibold text-blue-900">Company profile form</h2>
          <p className="text-sm text-gray-500">What a company sees at &ldquo;{t.common.editProfile}&rdquo; after signing up.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{t.profileEdit.titleCompany}</CardTitle>
            <CardDescription>{t.profileEdit.descriptionCompany}</CardDescription>
          </CardHeader>
          <form onSubmit={(e) => e.preventDefault()}>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="full_name">{t.profileEdit.fullName}</Label>
                <Input id="full_name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <CompanyProfileFields
                values={company}
                onChange={(field, value) => setCompany((prev) => ({ ...prev, [field]: value }))}
              />
            </CardContent>
            <CardFooter className="flex-col gap-2">
              <Button type="submit" disabled className="w-full">{t.profileEdit.save}</Button>
              <p className="text-xs text-amber-700">{PREVIEW_NOTICE}</p>
            </CardFooter>
          </form>
        </Card>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Step 2</p>
          <h2 className="text-lg font-semibold text-blue-900">Position form</h2>
          <p className="text-sm text-gray-500">What a company sees at &ldquo;{t.dashboard.positions.postButton}&rdquo; once approved.</p>
        </div>
        <PositionForm previewNotice={PREVIEW_NOTICE} />
      </section>
    </div>
  );
}
