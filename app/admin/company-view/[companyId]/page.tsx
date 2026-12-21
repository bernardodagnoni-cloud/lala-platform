import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getServerT } from "@/lib/i18n/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { PositionRow, ProfileRow } from "@/types/database";
import PreviewShell from "../PreviewShell";

// Read-only replica of the company section of /dashboard, as seen by the given company.
export default async function CompanyViewPage({ params }: { params: Promise<{ companyId: string }> }) {
  const { companyId } = await params;
  const admin = createAdminClient();

  const [{ data: profileData }, { data: positionsData }] = await Promise.all([
    admin.from("profiles").select("*").eq("id", companyId).eq("role", "company").maybeSingle(),
    admin.from("positions").select("*").eq("company_profile_id", companyId).order("created_at", { ascending: false }),
  ]);

  const profile = profileData as ProfileRow | null;
  if (!profile) notFound();
  const positions = (positionsData ?? []) as PositionRow[];

  const { t } = await getServerT();
  const companyName = profile.company_name || profile.full_name;

  return (
    <PreviewShell
      companyName={companyName}
      backHref="/admin?tab=company-view"
      backLabel={t.admin.backToAdmin}
      brandLabel={t.common.lalaPlatform}
      bannerLabel={t.admin.previewBannerLabel}
      bannerText={t.admin.previewBannerText}
    >
      <main className="max-w-4xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-blue-950">
            {t.dashboard.welcome.replace("{name}", companyName ?? "")}
          </h1>
          <p className="text-gray-500 mt-1">{t.dashboard.welcomeSubtitleCompany}</p>
          {!profile.approved && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-amber-700 bg-amber-100 rounded-full px-2.5 py-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              {t.admin.pendingApproval}
            </p>
          )}
        </div>

        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-blue-900">{t.dashboard.companyProfile.sectionTitle}</h2>
            <Card>
              <CardContent className="pt-6 space-y-3 text-sm">
                {profile.company_name && (
                  <div><span className="font-medium">{t.dashboard.companyProfile.company}:</span> {profile.company_name}</div>
                )}
                {profile.location && (
                  <div><span className="font-medium">{t.dashboard.companyProfile.headquarters}:</span> {profile.location}</div>
                )}
                {profile.website && (
                  <div>
                    <span className="font-medium">{t.dashboard.companyProfile.website}:</span>{" "}
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{profile.website}</a>
                  </div>
                )}
                {profile.linkedin_url && (
                  <div>
                    <span className="font-medium">{t.dashboard.companyProfile.linkedin}:</span>{" "}
                    <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{profile.linkedin_url}</a>
                  </div>
                )}
                {profile.company_description && (
                  <div><span className="font-medium">{t.dashboard.companyProfile.whatWeDo}:</span> {profile.company_description}</div>
                )}
                {profile.bio && (
                  <div><span className="font-medium">{t.dashboard.companyProfile.whyJoinUs}:</span> {profile.bio}</div>
                )}
                {!profile.company_name && !profile.company_description && (
                  <p className="text-gray-400 py-4 text-center">{t.dashboard.companyProfile.noProfile}</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-blue-900">{t.dashboard.positions.sectionTitle}</h2>
            {positions.length > 0 ? (
              <div className="grid gap-4">
                {positions.map((pos) => (
                  <Card key={pos.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base">{pos.title}</CardTitle>
                          <CardDescription>
                            {pos.opportunity_type}{pos.work_modality ? ` · ${pos.work_modality}` : ""}{pos.location ? ` · ${pos.location}` : ""}
                          </CardDescription>
                        </div>
                        <Badge variant={pos.is_active ? "default" : "secondary"}>
                          {pos.is_active ? t.dashboard.positions.active : t.dashboard.positions.closed}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 line-clamp-2">{pos.description}</p>
                    </CardContent>
                    <CardFooter>
                      <Link href={`/admin/company-view/${companyId}/positions/${pos.id}`}>
                        <Button size="sm">{t.dashboard.positions.viewMatches}</Button>
                      </Link>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-10 text-center text-gray-400">{t.dashboard.positions.empty}</CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </PreviewShell>
  );
}
