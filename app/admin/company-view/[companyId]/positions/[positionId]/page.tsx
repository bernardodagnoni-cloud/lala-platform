import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getServerT } from "@/lib/i18n/server";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { PositionRow, ProfileDiversityRow } from "@/types/database";
import PreviewShell, { ScoreBadge } from "../../../PreviewShell";

type MatchRow = {
  score: number;
  match_reason: string;
  gaps: string | null;
  lalider_profile_id: string;
  profiles: { full_name: string | null; linkedin_url: string | null } | null;
};

// Read-only replica of /positions/[id]/matches, showing the saved matches the company sees.
export default async function CompanyViewPositionPage({
  params,
}: {
  params: Promise<{ companyId: string; positionId: string }>;
}) {
  const { companyId, positionId } = await params;
  const admin = createAdminClient();

  const [{ data: companyData }, { data: positionData }, { data: matchesData }] = await Promise.all([
    admin.from("profiles").select("company_name, full_name").eq("id", companyId).eq("role", "company").maybeSingle(),
    admin.from("positions").select("*").eq("id", positionId).eq("company_profile_id", companyId).maybeSingle(),
    admin
      .from("matches")
      .select("score, match_reason, gaps, lalider_profile_id, profiles!lalider_profile_id(full_name, linkedin_url)")
      .eq("position_id", positionId)
      .order("score", { ascending: false }),
  ]);

  const company = companyData as { company_name: string | null; full_name: string } | null;
  const position = positionData as PositionRow | null;
  if (!company || !position) notFound();
  const matches = (matchesData ?? []) as unknown as MatchRow[];

  // Companies only see the diversity census on affirmative-action positions.
  const diversityByCandidate: Record<string, ProfileDiversityRow> = {};
  if (position.affirmative_action && matches.length > 0) {
    const { data } = await admin
      .from("profile_diversity")
      .select("*")
      .in("profile_id", matches.map((m) => m.lalider_profile_id));
    (data as ProfileDiversityRow[] | null)?.forEach((d) => { diversityByCandidate[d.profile_id] = d; });
  }

  const { t } = await getServerT();
  const companyName = company.company_name || company.full_name;

  return (
    <PreviewShell
      companyName={companyName}
      backHref={`/admin/company-view/${companyId}`}
      backLabel={t.admin.backToCompanyDashboard}
      brandLabel={t.common.lalaPlatform}
      bannerLabel={t.admin.previewBannerLabel}
      bannerText={t.admin.previewBannerText}
    >
      <main className="max-w-3xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-blue-950">{position.title}</h1>
          <p className="text-gray-500 mt-1">
            {position.opportunity_type}
            {position.work_modality ? ` · ${position.work_modality}` : ""}
            {position.location ? ` · ${position.location}` : ""}
          </p>
        </div>

        {matches.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-gray-400 space-y-1">
              <p>{t.positionsMatches.analyzeDescription}</p>
              <p className="text-xs">{t.admin.noMatchesRunYet.replace("{button}", t.positionsMatches.findMatches)}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">
              {`${matches.length} ${matches.length > 1 ? t.positionsMatches.matchedCandidates : t.positionsMatches.matchedCandidate}`}
            </h2>

            {matches.map((match, i) => {
              const diversity = position.affirmative_action ? diversityByCandidate[match.lalider_profile_id] : undefined;
              return (
                <Card key={match.lalider_profile_id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">#{i + 1}: {match.profiles?.full_name ?? t.positionsMatches.unknownCandidate}</CardTitle>
                        <CardDescription>{t.positionsMatches.matchScore}</CardDescription>
                      </div>
                      <ScoreBadge score={match.score} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">{t.positionsMatches.whyTheyFit}</p>
                      <p className="text-sm text-gray-600">{match.match_reason}</p>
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
                    {match.profiles?.linkedin_url && (
                      <>
                        <Separator />
                        <a
                          href={match.profiles.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline font-medium"
                        >
                          {t.positionsMatches.viewLinkedin}
                        </a>
                      </>
                    )}
                    {diversity && (
                      <>
                        <Separator />
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">{t.positionsMatches.diversitySectionTitle}</p>
                          <p className="text-xs text-gray-400 mb-2">{t.positionsMatches.diversityHint}</p>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-600">
                            <div><span className="text-gray-400">{t.diversity.genderLabel}:</span> {diversity.gender ?? "—"}</div>
                            <div><span className="text-gray-400">{t.diversity.genderIdentityLabel}:</span> {diversity.gender_identity ?? "—"}</div>
                            <div><span className="text-gray-400">{t.diversity.sexualOrientationLabel}:</span> {diversity.sexual_orientation ?? "—"}</div>
                            <div><span className="text-gray-400">{t.diversity.raceLabel}:</span> {diversity.race_color ?? "—"}</div>
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </PreviewShell>
  );
}
