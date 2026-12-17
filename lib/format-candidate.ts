import type { WorkExperienceEntry } from "@/types/database";
import { isLanguageCode, type LanguageCode } from "@/lib/tags";

type ExperienceLabels = { at: string; present: string; locale: string };

// Defaults keep the English, machine-oriented output used in the AI matching prompts.
const ENGLISH_EXPERIENCE: ExperienceLabels = { at: "at", present: "present", locale: "" };

const DATE_LOCALES: Record<string, string> = { en: "en-US", pt: "pt-BR", es: "es-419" };

// "2026-04" → "Apr 2026" / "abr. de 2026" / "abr 2026". Without a locale the raw
// value is kept as-is (the AI prompts want the unambiguous ISO form).
function formatMonth(value: string, locale: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!locale || !match) return value;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  return date.toLocaleDateString(DATE_LOCALES[locale] ?? locale, { month: "short", year: "numeric" });
}

export function formatWorkExperience(
  entries: WorkExperienceEntry[] | null | undefined,
  labels: ExperienceLabels = ENGLISH_EXPERIENCE,
): string {
  if (!entries || entries.length === 0) return "Not specified";
  return entries
    .map((entry) => {
      const start = entry.startDate ? formatMonth(entry.startDate, labels.locale) : "?";
      const end = entry.current ? labels.present : entry.endDate ? formatMonth(entry.endDate, labels.locale) : "?";
      const header = [entry.title, entry.company].filter(Boolean).join(` ${labels.at} `);
      return [header, `${start} – ${end}`, entry.description].filter(Boolean).join(" | ");
    })
    .join("; ");
}

const ENGLISH_LANGUAGE_NAMES: Record<LanguageCode, string> = { pt: "Portuguese", en: "English", es: "Spanish" };

export function formatLanguages(
  languages: string[] | null | undefined,
  names: Record<LanguageCode, string> = ENGLISH_LANGUAGE_NAMES,
): string {
  if (!languages || languages.length === 0) return "Not specified";
  return languages.map((l) => (isLanguageCode(l) ? names[l] : l)).join(", ");
}

export function formatSkills(skills: string[] | null | undefined): string {
  return skills && skills.length > 0 ? skills.join(", ") : "Not specified";
}

export function formatList(values: string[] | null | undefined): string {
  return values && values.length > 0 ? values.join(", ") : "Not specified";
}
