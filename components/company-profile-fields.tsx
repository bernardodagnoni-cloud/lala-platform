"use client";

import { useT } from "@/components/language-provider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type CompanyProfileValues = {
  company_name?: string | null;
  location?: string | null;
  website?: string | null;
  linkedin_url?: string | null;
  company_description?: string | null;
  bio?: string | null;
};

// The company-specific fields of the profile form. Used by /profile/edit and by
// the admin preview of an empty company form.
export function CompanyProfileFields({
  values,
  onChange,
}: {
  values: CompanyProfileValues;
  onChange: (field: keyof CompanyProfileValues, value: string) => void;
}) {
  const t = useT();
  return (
    <>
      <div className="space-y-1">
        <Label htmlFor="company_name">{t.profileEdit.companyName}</Label>
        <Input
          id="company_name"
          value={values.company_name ?? ""}
          onChange={(e) => onChange("company_name", e.target.value)}
          required
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="location">{t.profileEdit.headquarters}</Label>
        <Input
          id="location"
          placeholder={t.profileEdit.headquartersPlaceholder}
          value={values.location ?? ""}
          onChange={(e) => onChange("location", e.target.value)}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="website">{t.profileEdit.website}</Label>
        <Input
          id="website"
          type="url"
          placeholder="https://"
          value={values.website ?? ""}
          onChange={(e) => onChange("website", e.target.value)}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="linkedin_url">{t.profileEdit.linkedinCompany}</Label>
        <Input
          id="linkedin_url"
          type="url"
          placeholder={t.profileEdit.linkedinCompanyPlaceholder}
          value={values.linkedin_url ?? ""}
          onChange={(e) => onChange("linkedin_url", e.target.value)}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="company_description">{t.profileEdit.whatCompanyDoes}</Label>
        <Textarea
          id="company_description"
          placeholder={t.profileEdit.whatCompanyPlaceholder}
          value={values.company_description ?? ""}
          onChange={(e) => onChange("company_description", e.target.value)}
          rows={3}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="bio">{t.profileEdit.whyJoin}</Label>
        <Textarea
          id="bio"
          placeholder={t.profileEdit.whyJoinPlaceholder}
          value={values.bio ?? ""}
          onChange={(e) => onChange("bio", e.target.value)}
          rows={3}
        />
      </div>
    </>
  );
}
