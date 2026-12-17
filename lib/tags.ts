export const MAX_TAG_LENGTH = 50;
export const MAX_TAGS = 15;

// Languages are stored as these codes; anything else in profiles.languages is
// free text the LALíder typed under "Other".
export const LANGUAGE_CODES = ["pt", "en", "es"] as const;
export type LanguageCode = (typeof LANGUAGE_CODES)[number];

export function isLanguageCode(value: string): value is LanguageCode {
  return (LANGUAGE_CODES as readonly string[]).includes(value);
}

// Splits free text on commas/semicolons into trimmed, non-empty entries.
export function splitTags(raw: string): string[] {
  return raw
    .split(/[,;]/)
    .map((s) => s.trim().replace(/\s+/g, " "))
    .filter(Boolean);
}

// Case-insensitive dedupe that keeps the first spelling seen.
export function dedupeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tag of tags) {
    const key = tag.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(tag.trim());
  }
  return out;
}
