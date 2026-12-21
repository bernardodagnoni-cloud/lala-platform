"use client";

import { useState } from "react";
import { useT } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CompanyProfileFields, type CompanyProfileValues } from "@/components/company-profile-fields";
import { PositionForm } from "@/components/position-form";

// The two forms a brand-new company fills in, rendered empty and with saving disabled.
export default function EmptyForms() {
  const t = useT();
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState<CompanyProfileValues>({});

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{t.admin.step.replace("{n}", "1")}</p>
          <h2 className="text-lg font-semibold text-blue-900">{t.admin.profileFormTitle}</h2>
          <p className="text-sm text-gray-500">{t.admin.profileFormDescription.replace("{button}", t.common.editProfile)}</p>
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
              <p className="text-xs text-amber-700">{t.admin.previewNotice}</p>
            </CardFooter>
          </form>
        </Card>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{t.admin.step.replace("{n}", "2")}</p>
          <h2 className="text-lg font-semibold text-blue-900">{t.admin.positionFormTitle}</h2>
          <p className="text-sm text-gray-500">{t.admin.positionFormDescription.replace("{button}", t.dashboard.positions.postButton)}</p>
        </div>
        <PositionForm previewNotice={t.admin.previewNotice} />
      </section>
    </div>
  );
}
