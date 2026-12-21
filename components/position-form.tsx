"use client";

import { useState } from "react";
import { useT } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type PositionFormValues = {
  title: string;
  description: string;
  requirements: string;
  location: string;
  opportunityType: string;
  workModality: string;
  affirmativeAction: boolean;
};

// The "post a position" form. Used by /positions/new and by the admin preview
// (which passes no onSubmit, so nothing is ever saved).
export function PositionForm({
  onSubmit,
  saving = false,
  error = null,
  previewNotice,
}: {
  onSubmit?: (values: PositionFormValues) => void;
  saving?: boolean;
  error?: string | null;
  previewNotice?: string;
}) {
  const t = useT();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [location, setLocation] = useState("");
  const [opportunityType, setOpportunityType] = useState("");
  const [workModality, setWorkModality] = useState("");
  const [affirmativeAction, setAffirmativeAction] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit?.({ title, description, requirements, location, opportunityType, workModality, affirmativeAction });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.positionsNew.title}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-700 text-sm rounded-md px-3 py-2">{error}</div>
          )}
          <div className="space-y-1">
            <Label htmlFor="title">{t.positionsNew.positionTitle}</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="space-y-1">
            <Label>{t.positionsNew.opportunityType}</Label>
            <Select onValueChange={(v: string | null) => setOpportunityType(v ?? "")} required>
              <SelectTrigger><SelectValue placeholder={t.positionsNew.opportunityTypePlaceholder} /></SelectTrigger>
              <SelectContent>
                {t.positionsNew.opportunityTypes.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="location">{t.positionsNew.location}</Label>
            <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder={t.positionsNew.locationPlaceholder} />
          </div>
          <div className="space-y-1">
            <Label>{t.positionsNew.workModality}</Label>
            <Select onValueChange={(v: string | null) => setWorkModality(v ?? "")}>
              <SelectTrigger><SelectValue placeholder={t.positionsNew.workModalityPlaceholder} /></SelectTrigger>
              <SelectContent>
                {t.positionsNew.workModalityOptions.map((opt) => (
                  <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <Checkbox
                checked={affirmativeAction}
                onCheckedChange={(checked: boolean) => setAffirmativeAction(checked)}
              />
              {t.positionsNew.affirmativeAction}
            </label>
            <p className="text-xs text-gray-400">{t.positionsNew.affirmativeActionHint}</p>
          </div>
          <div className="space-y-1">
            <Label htmlFor="description">{t.positionsNew.description}</Label>
            <Textarea
              id="description"
              placeholder={t.positionsNew.descriptionPlaceholder}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="requirements">{t.positionsNew.requirements}</Label>
            <Textarea
              id="requirements"
              placeholder={t.positionsNew.requirementsPlaceholder}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              rows={5}
              required
            />
          </div>
        </CardContent>
        <CardFooter className={previewNotice ? "flex-col gap-2" : undefined}>
          <Button type="submit" disabled={!onSubmit || saving || !opportunityType} className="w-full">
            {saving ? t.positionsNew.submitting : t.positionsNew.submit}
          </Button>
          {previewNotice && <p className="text-xs text-amber-700">{previewNotice}</p>}
        </CardFooter>
      </form>
    </Card>
  );
}
