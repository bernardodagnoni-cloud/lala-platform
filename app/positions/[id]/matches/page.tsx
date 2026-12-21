"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { GoldStar, BlueSparkle } from "@/components/brand-icons";
import type { ProfileDiversityRow } from "@/types/database";

type Match = {
  candidateId: string;
  name: string | null;
  score: number;
  matchReason: string;
  gaps: string;
  linkedin_url: string | null;
};

type Position = {
  id: string;
  title: string;
  opportunity_type: string;
  work_modality: string | null;
  location: string | null;
  affirmative_action: boolean;
};

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 8 ? "bg-green-100 text-green-800" :
    score >= 6 ? "bg-yellow-100 text-yellow-800" :
    "bg-orange-100 text-orange-800";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>
      {score}/10
    </span>
  );
}

export default function MatchesPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const t = useT();

  const [position, setPosition] = useState<Position | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [diversityByCandidate, setDiversityByCandidate] = useState<Record<string, ProfileDiversityRow>>({});
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadDiversity(candidateIds: string[], affirmativeAction: boolean) {
    if (!affirmativeAction || candidateIds.length === 0) { setDiversityByCandidate({}); return; }
    const supabase = createClient();
    const { data } = await supabase.from("profile_diversity").select("*").in("profile_id", candidateIds);
    const map: Record<string, ProfileDiversityRow> = {};
    (data as ProfileDiversityRow[] | null)?.forEach((d) => { map[d.profile_id] = d; });
    setDiversityByCandidate(map);
  }

  useEffect(() => {
    async function loadPageData() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/auth/login"); return; }

      const { data: posData } = await supabase
        .from("positions")
        .select("id, title, opportunity_type, work_modality, location, affirmative_action")
        .eq("id", id)
        .single();

      const pos = posData as Position | null;
      if (pos) setPosition(pos);

      // Load existing matches from the database
      const { data: existingMatches } = await supabase
        .from("matches")
        .select(`
          score,
          match_reason,
          gaps,
          lalider_profile_id,
          profiles!lalider_profile_id (
            full_name,
            linkedin_url
          )
        `)
        .eq("position_id", id)
        .order("score", { ascending: false });

      if (existingMatches && existingMatches.length > 0) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mapped = existingMatches.map((m: any) => ({
          candidateId: m.lalider_profile_id,
          name: m.profiles?.full_name ?? null,
          score: m.score,
          matchReason: m.match_reason,
          gaps: m.gaps ?? "",
          linkedin_url: m.profiles?.linkedin_url ?? null,
        }));
        setMatches(mapped);
        setFetched(true);
        await loadDiversity(mapped.map((m) => m.candidateId), pos?.affirmative_action ?? false);
      }
    }
    loadPageData();
  }, [id, router]);

  async function runMatching() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ positionId: id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(t.positionsMatches.errors[json.error_code as keyof typeof t.positionsMatches.errors] ?? t.positionsMatches.matchingFailed);
      const newMatches: Match[] = json.matches ?? [];
      setMatches(newMatches);
      setFetched(true);
      await loadDiversity(newMatches.map((m) => m.candidateId), position?.affirmative_action ?? false);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.positionsMatches.unknownError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-blue-950 px-6 py-4 flex items-center justify-between relative overflow-hidden">
        <GoldStar className="absolute -top-5 right-32 w-20 h-20 opacity-[0.08] rotate-12 pointer-events-none select-none" />
        <BlueSparkle className="absolute -bottom-5 right-4 w-16 h-16 opacity-[0.22] pointer-events-none select-none" />
        <span className="font-brand text-xl text-white">{t.common.lalaPlatform}</span>
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="text-white hover:bg-blue-900">{t.profileEdit.backToDashboard}</Button>
        </Link>
      </nav>
      <div className="h-1 w-full" style={{background: "linear-gradient(to right, #1e3a8a, #3C35DE, #FFC200)"}} />

      <main className="max-w-3xl mx-auto p-6 space-y-6">
        {position && (
          <div>
            <h1 className="text-2xl font-bold text-blue-950">{position.title}</h1>
            <p className="text-gray-500 mt-1">
              {position.opportunity_type}
              {position.work_modality ? ` · ${position.work_modality}` : ""}
              {position.location ? ` · ${position.location}` : ""}
            </p>
          </div>
        )}

        {!fetched && (
          <Card>
            <CardContent className="py-10 flex flex-col items-center gap-4">
              <p className="text-gray-500 text-center max-w-sm">
                {t.positionsMatches.analyzeDescription}
              </p>
              <Button onClick={runMatching} disabled={loading} size="lg">
                {loading ? t.positionsMatches.analyzing : t.positionsMatches.findMatches}
              </Button>
              {error && <p className="text-red-600 text-sm">{error}</p>}
            </CardContent>
          </Card>
        )}

        {fetched && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {matches.length > 0
                  ? `${matches.length} ${matches.length > 1 ? t.positionsMatches.matchedCandidates : t.positionsMatches.matchedCandidate}`
                  : t.positionsMatches.noStrongMatches}
              </h2>
              <Button variant="outline" size="sm" onClick={runMatching} disabled={loading}>
                {loading ? t.positionsMatches.reRunning : t.positionsMatches.reRun}
              </Button>
            </div>

            {matches.length === 0 && (
              <Card>
                <CardContent className="py-8 text-center text-gray-400">
                  {t.positionsMatches.noLalideres}
                </CardContent>
              </Card>
            )}

            {matches.map((match, i) => (
              <Card key={match.candidateId}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">#{i + 1}: {match.name ?? t.positionsMatches.unknownCandidate}</CardTitle>
                      <CardDescription>{t.positionsMatches.matchScore}</CardDescription>
                    </div>
                    <ScoreBadge score={match.score} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">{t.positionsMatches.whyTheyFit}</p>
                    <p className="text-sm text-gray-600">{match.matchReason}</p>
                  </div>
                  {match.gaps && (
                    <>
                      <Separator />
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">{t.positionsMatches.potentialGaps}</p>
                        <p className="text-sm text-gray-500">{match.gaps}</p>
                      </div>
                    </>
                  )}
                  {match.linkedin_url && (
                    <>
                      <Separator />
                      <a
                        href={match.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline font-medium"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                        </svg>
                        {t.positionsMatches.viewLinkedin}
                      </a>
                    </>
                  )}
                  {position?.affirmative_action && diversityByCandidate[match.candidateId] && (
                    <>
                      <Separator />
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">{t.positionsMatches.diversitySectionTitle}</p>
                        <p className="text-xs text-gray-400 mb-2">{t.positionsMatches.diversityHint}</p>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-600">
                          <div><span className="text-gray-400">{t.diversity.genderLabel}:</span> {diversityByCandidate[match.candidateId].gender ?? "—"}</div>
                          <div><span className="text-gray-400">{t.diversity.genderIdentityLabel}:</span> {diversityByCandidate[match.candidateId].gender_identity ?? "—"}</div>
                          <div><span className="text-gray-400">{t.diversity.sexualOrientationLabel}:</span> {diversityByCandidate[match.candidateId].sexual_orientation ?? "—"}</div>
                          <div><span className="text-gray-400">{t.diversity.raceLabel}:</span> {diversityByCandidate[match.candidateId].race_color ?? "—"}</div>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
