"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MAX_TAG_LENGTH, MAX_TAGS, dedupeTags, splitTags } from "@/lib/tags";

type TagInputProps = {
  id?: string;
  value: string[];
  onChange: (tags: string[]) => void;
  // The text not yet turned into a tag is lifted to the parent so a save can
  // include it — otherwise typing a skill and hitting "Save profile" without
  // pressing Add would silently drop it.
  draft: string;
  onDraftChange: (draft: string) => void;
  placeholder: string;
  addLabel: string;
  removeLabel: (tag: string) => string;
  tooLongMessage: string;
  tooManyMessage: string;
};

// Merges `raw` (which may hold several comma-separated entries) into `tags`,
// enforcing the per-tag length and total-count limits. Returns the error kind
// when something had to be left out.
export function addTags(tags: string[], raw: string): { tags: string[]; error: "tooLong" | "tooMany" | null } {
  const incoming = splitTags(raw);
  let error: "tooLong" | "tooMany" | null = null;
  const accepted = incoming.filter((tag) => {
    if (tag.length > MAX_TAG_LENGTH) { error = "tooLong"; return false; }
    return true;
  });
  const merged = dedupeTags([...tags, ...accepted]);
  if (merged.length > MAX_TAGS) {
    // Existing tags (even legacy ones above the limit) are never dropped; only new ones are refused.
    return { tags: tags.length >= MAX_TAGS ? tags : merged.slice(0, MAX_TAGS), error: "tooMany" };
  }
  return { tags: merged, error };
}

export function TagInput({
  id,
  value,
  onChange,
  draft,
  onDraftChange,
  placeholder,
  addLabel,
  removeLabel,
  tooLongMessage,
  tooManyMessage,
}: TagInputProps) {
  const [error, setError] = useState<string | null>(null);

  function commit() {
    if (!draft.trim()) return;
    const result = addTags(value, draft);
    onChange(result.tags);
    setError(result.error === "tooLong" ? tooLongMessage : result.error === "tooMany" ? tooManyMessage : null);
    // Keep an over-long entry in the box so it can be shortened rather than retyped.
    if (result.error !== "tooLong") onDraftChange("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    // Enter must add the tag, never submit the surrounding profile form.
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    } else if (e.key === "Backspace" && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div className="space-y-2">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map((tag) => (
            <li key={tag.toLowerCase()} className="inline-flex items-center gap-1 rounded-full bg-blue-50 ring-1 ring-blue-200 pl-3 pr-1 py-0.5 text-sm text-blue-900">
              <span className="break-all">{tag}</span>
              <button
                type="button"
                onClick={() => { onChange(value.filter((t) => t !== tag)); setError(null); }}
                aria-label={removeLabel(tag)}
                className="rounded-full w-6 h-6 inline-flex items-center justify-center text-blue-700 hover:bg-blue-100"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          placeholder={placeholder}
          maxLength={MAX_TAG_LENGTH * 4}
          enterKeyHint="done"
          onChange={(e) => {
            // A pasted or typed comma commits everything before it.
            if (e.target.value.includes(",") || e.target.value.includes(";")) {
              const result = addTags(value, e.target.value);
              onChange(result.tags);
              setError(result.error === "tooLong" ? tooLongMessage : result.error === "tooMany" ? tooManyMessage : null);
              onDraftChange("");
              return;
            }
            onDraftChange(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          aria-invalid={error ? true : undefined}
        />
        <Button type="button" variant="outline" onClick={commit} className="shrink-0">
          {addLabel}
        </Button>
      </div>
      {error && <p className="text-xs text-red-600" role="alert">{error}</p>}
      <p className="text-xs text-gray-400 text-right">{value.length}/{MAX_TAGS}</p>
    </div>
  );
}
