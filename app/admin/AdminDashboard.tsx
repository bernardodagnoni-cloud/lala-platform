"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/components/language-provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import { formatWorkExperience, formatLanguages, formatSkills, formatList } from "@/lib/format-candidate";
import type { WorkExperienceEntry } from "@/types/database";

type Diversity = {
  gender: string | null;
  gender_identity: string | null;
  sexual_orientation: string | null;
  race_color: string | null;
};

type Profile = {
  id: string;
  full_name: string;
  role: string;
  phone: string | null;
  location: string | null;
  bio: string | null;
  education: string | null;
  work_experience: WorkExperienceEntry[] | null;
  languages: string[] | null;
  skills: string[] | null;
  opportunity_type: string[] | null;
  desired_role: string | null;
  open_to_relocate: string | null;
  work_arrangements: string[] | null;
  life_stage: string | null;
  open_to_opportunities: boolean | null;
  linkedin_url: string | null;
  company_name: string | null;
  company_description: string | null;
  website: string | null;
  approved: boolean | null;
  created_at: string;
  diversity: Diversity | null;
};

type Position = {
  id: string;
  title: string;
  opportunity_type: string;
  location: string | null;
  affirmative_action: boolean;
  is_active: boolean;
  created_at: string;
  company_profile_id: string;
  profiles: { company_name: string | null } | null;
};

type Match = {
  id: string;
  score: number;
  created_at: string;
  positions: { title: string } | null;
  profiles: { full_name: string } | null;
};

type Stats = { lalideres: number; companies: number; positions: number; matches: number };

type Tab = "users" | "positions" | "matches" | "company-view";

const TABS: Tab[] = ["users", "positions", "matches", "company-view"];

export default function AdminDashboard({
  stats,
  profiles: initialProfiles,
  positions: initialPositions,
  matches,
  initialTab = "users",
}: {
  initialTab?: Tab;
  stats: Stats;
  profiles: Profile[];
  positions: Position[];
  matches: Match[];
}) {
  const { t: tr, locale } = useLanguage();
  const a = tr.admin;
  const tabLabels: Record<Tab, string> = {
    users: a.tabUsers,
    positions: a.tabPositions,
    matches: a.tabMatches,
    "company-view": a.tabCompanyView,
  };
  const formatDate = (d: string) => new Date(d).toLocaleDateString(locale);
  const [tab, setTab] = useState<Tab>(initialTab);
  const [profiles, setProfiles] = useState(initialProfiles);
  const [positions, setPositions] = useState(initialPositions);
  const [toggling, setToggling] = useState<string | null>(null);
  const [matching, setMatching] = useState<string | null>(null);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [approving, setApproving] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  async function togglePosition(id: string, current: boolean) {
    setToggling(id);
    const res = await fetch(`/api/admin/positions/${id}/toggle`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !current }),
    });
    if (res.ok) {
      setPositions((prev) => prev.map((p) => p.id === id ? { ...p, is_active: !current } : p));
    }
    setToggling(null);
  }

  async function approveProfile(id: string) {
    setApproving(id);
    const res = await fetch(`/api/admin/profiles/${id}/approve`, { method: "POST" });
    if (res.ok) {
      setProfiles((prev) => prev.map((p) => p.id === id ? { ...p, approved: true } : p));
    }
    setApproving(null);
  }

  async function deleteProfile(id: string, name: string) {
    if (!confirm(a.deleteConfirm.replace("{name}", name))) return;
    setDeleting(id);
    const res = await fetch(`/api/admin/profiles/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProfiles((prev) => prev.filter((p) => p.id !== id));
    }
    setDeleting(null);
  }

  async function triggerMatch(positionId: string) {
    setMatching(positionId);
    setMatchError(null);
    const res = await fetch("/api/admin/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ positionId }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setMatchError(tr.positionsMatches.errors[json.error_code as keyof typeof tr.positionsMatches.errors] ?? a.matchFailed);
    setMatching(null);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-800">{tr.profileEdit.backToDashboard}</Link>
          <span className="text-gray-300">|</span>
          <span className="font-bold text-blue-900">{a.portalTitle}</span>
        </div>
        <LanguageSwitcher />
      </nav>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: a.statLalideres, value: stats.lalideres },
            { label: a.statCompanies, value: stats.companies },
            { label: a.statPositions, value: stats.positions },
            { label: a.statMatches, value: stats.matches },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-blue-900">{s.value}</div>
                <div className="text-sm text-gray-500 mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex gap-6">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                  tab === t
                    ? "border-blue-900 text-blue-900"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tabLabels[t]}
              </button>
            ))}
          </div>
        </div>

        {/* Users tab */}
        {tab === "users" && (
          <Card>
            <CardHeader>
              <CardTitle>{a.allUsers.replace("{count}", String(profiles.length))}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50 text-left text-gray-500">
                      <th className="px-4 py-3 font-medium">{a.colName}</th>
                      <th className="px-4 py-3 font-medium">{a.colRole}</th>
                      <th className="px-4 py-3 font-medium">{a.colLocation}</th>
                      <th className="px-4 py-3 font-medium">{a.colJoined}</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {profiles.map((p) => (
                      <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedProfile(p)}>
                        <td className="px-4 py-3 font-medium">{p.full_name}</td>
                        <td className="px-4 py-3">
                          <Badge variant={p.role === "company" ? "default" : "secondary"}>
                            {p.role === "laLider" ? a.roleLalider : a.roleCompany}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-gray-500">{p.location ?? "—"}</td>
                        <td className="px-4 py-3 text-gray-500">
                          {formatDate(p.created_at)}
                        </td>
                        <td className="px-4 py-3">
                          {p.role === "company" && (
                            p.approved
                              ? <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-100 rounded-full px-2 py-0.5"><span className="w-1.5 h-1.5 rounded-full bg-green-500" />Approved</span>
                              : <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-100 rounded-full px-2 py-0.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-400" />Pending</span>
                          )}
                        </td>
                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center gap-2">
                            {p.role === "company" && !p.approved && (
                              <Button
                                size="sm"
                                disabled={approving === p.id}
                                onClick={() => approveProfile(p.id)}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                {approving === p.id ? a.approving : a.approve}
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={deleting === p.id}
                              onClick={() => deleteProfile(p.id, p.full_name)}
                              className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                            >
                              {deleting === p.id ? a.deleting : a.delete}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {profiles.length === 0 && (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">{a.noUsers}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Positions tab */}
        {tab === "positions" && (
          <Card>
            <CardHeader>
              <CardTitle>{a.allPositions.replace("{count}", String(positions.length))}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {matchError && (
                <div className="mx-4 mt-4 bg-red-50 text-red-700 text-sm rounded-md px-3 py-2">{matchError}</div>
              )}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50 text-left text-gray-500">
                      <th className="px-4 py-3 font-medium">{a.colTitle}</th>
                      <th className="px-4 py-3 font-medium">{a.colCompany}</th>
                      <th className="px-4 py-3 font-medium">{a.colType}</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">{a.colActions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {positions.map((pos) => (
                      <tr key={pos.id} className="border-b last:border-0 hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">{pos.title}</td>
                        <td className="px-4 py-3 text-gray-500">{pos.profiles?.company_name ?? "—"}</td>
                        <td className="px-4 py-3 text-gray-500">{pos.opportunity_type}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <Badge variant={pos.is_active ? "default" : "secondary"}>
                              {pos.is_active ? tr.dashboard.positions.active : tr.dashboard.positions.closed}
                            </Badge>
                            {pos.affirmative_action && <Badge variant="outline">{a.affirmativeAction}</Badge>}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={toggling === pos.id}
                              onClick={() => togglePosition(pos.id, pos.is_active)}
                            >
                              {toggling === pos.id ? "…" : pos.is_active ? a.deactivate : a.activate}
                            </Button>
                            <Button
                              size="sm"
                              disabled={matching === pos.id}
                              onClick={() => triggerMatch(pos.id)}
                            >
                              {matching === pos.id ? a.running : a.runMatch}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {positions.length === 0 && (
                      <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">{a.noPositions}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Matches tab */}
        {tab === "matches" && (
          <Card>
            <CardHeader>
              <CardTitle>{a.allMatches.replace("{count}", String(matches.length))}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50 text-left text-gray-500">
                      <th className="px-4 py-3 font-medium">{a.colPosition}</th>
                      <th className="px-4 py-3 font-medium">{a.colCandidate}</th>
                      <th className="px-4 py-3 font-medium">{a.colScore}</th>
                      <th className="px-4 py-3 font-medium">{a.colDate}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matches.map((m) => (
                      <tr key={m.id} className="border-b last:border-0 hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">{m.positions?.title ?? "—"}</td>
                        <td className="px-4 py-3 text-gray-500">{m.profiles?.full_name ?? "—"}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                            m.score >= 8 ? "bg-green-100 text-green-800" :
                            m.score >= 6 ? "bg-yellow-100 text-yellow-800" :
                            "bg-orange-100 text-orange-800"
                          }`}>
                            {m.score}/10
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500">
                          {formatDate(m.created_at)}
                        </td>
                      </tr>
                    ))}
                    {matches.length === 0 && (
                      <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">{a.noMatches}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
        {/* Company view tab */}
        {tab === "company-view" && (() => {
          const companies = profiles.filter((p) => p.role === "company");
          return (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle>{a.companyViewTitle.replace("{count}", String(companies.length))}</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">{a.companyViewDescription}</p>
                  </div>
                  <Link href="/admin/company-view/empty-forms" className="shrink-0">
                    <Button size="sm">{a.previewEmptyForms}</Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-gray-50 text-left text-gray-500">
                        <th className="px-4 py-3 font-medium">{a.colCompany}</th>
                        <th className="px-4 py-3 font-medium">{a.colHeadquarters}</th>
                        <th className="px-4 py-3 font-medium">{a.colPositionCount}</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {companies.map((c) => {
                        const name = c.company_name || c.full_name;
                        const positionCount = positions.filter((pos) => pos.company_profile_id === c.id).length;
                        return (
                          <tr key={c.id} className="border-b last:border-0 hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium">{name}</td>
                            <td className="px-4 py-3 text-gray-500">{c.location ?? "—"}</td>
                            <td className="px-4 py-3 text-gray-500">{positionCount}</td>
                            <td className="px-4 py-3">
                              {c.approved
                                ? <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-100 rounded-full px-2 py-0.5"><span className="w-1.5 h-1.5 rounded-full bg-green-500" />Approved</span>
                                : <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-100 rounded-full px-2 py-0.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-400" />Pending</span>}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Link href={`/admin/company-view/${c.id}`}>
                                <Button size="sm" variant="outline">{a.viewAsCompany}</Button>
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                      {companies.length === 0 && (
                        <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">{a.noCompanies}</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          );
        })()}
      </main>

      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex" onClick={() => setSelectedProfile(null)}>
          <div className="absolute inset-0 bg-black/40" />
          <div
            className="relative ml-auto h-full w-full max-w-md bg-white shadow-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-blue-900">{selectedProfile.full_name}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{a.joined.replace("{date}", formatDate(selectedProfile.created_at))}</p>
              </div>
              <button onClick={() => setSelectedProfile(null)} className="text-gray-400 hover:text-gray-700 text-xl leading-none">✕</button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="flex items-center gap-2">
                <Badge variant={selectedProfile.role === "company" ? "default" : "secondary"}>
                  {selectedProfile.role === "laLider" ? a.roleLalider : a.roleCompany}
                </Badge>
                {selectedProfile.role === "laLider" && (
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${selectedProfile.open_to_opportunities !== false ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${selectedProfile.open_to_opportunities !== false ? "bg-green-500" : "bg-gray-400"}`} />
                    {selectedProfile.open_to_opportunities !== false ? tr.dashboard.laliderProfile.openToOpportunities : tr.dashboard.laliderProfile.notOpenToOpportunities}
                  </span>
                )}
              </div>

              {selectedProfile.role === "laLider" && (
                <>
                  {selectedProfile.phone && <Row label={a.mobileNumber} value={selectedProfile.phone} />}
                  {selectedProfile.life_stage && <Row label={tr.dashboard.laliderProfile.lifeStage} value={selectedProfile.life_stage} />}
                  {selectedProfile.location && <Row label={tr.dashboard.laliderProfile.location} value={selectedProfile.location} />}
                  {selectedProfile.education && <Row label={tr.dashboard.laliderProfile.education} value={selectedProfile.education} />}
                  {selectedProfile.bio && <Row label={tr.dashboard.laliderProfile.about} value={selectedProfile.bio} />}
                  {selectedProfile.work_experience && selectedProfile.work_experience.length > 0 && (
                    <Row label={tr.dashboard.laliderProfile.experience} value={formatWorkExperience(selectedProfile.work_experience, { at: tr.dashboard.laliderProfile.experienceAt, present: tr.dashboard.laliderProfile.experiencePresent, locale })} />
                  )}
                  {selectedProfile.languages?.length ? (
                    <Row label={tr.dashboard.laliderProfile.languages} value={formatLanguages(selectedProfile.languages, tr.profileEdit.languageNames)} />
                  ) : null}
                  {selectedProfile.skills?.length ? (
                    <Row label={tr.dashboard.laliderProfile.skills} value={formatSkills(selectedProfile.skills)} />
                  ) : null}
                  {selectedProfile.opportunity_type && selectedProfile.opportunity_type.length > 0 && (
                    <Row label={a.opportunityType} value={formatList(selectedProfile.opportunity_type)} />
                  )}
                  {selectedProfile.desired_role && <Row label={tr.dashboard.laliderProfile.desiredRole} value={selectedProfile.desired_role} />}
                  {selectedProfile.open_to_relocate && <Row label={tr.dashboard.laliderProfile.openToRelocate} value={selectedProfile.open_to_relocate} />}
                  {selectedProfile.work_arrangements && selectedProfile.work_arrangements.length > 0 && (
                    <Row label={a.workArrangements} value={formatList(selectedProfile.work_arrangements)} />
                  )}
                  {selectedProfile.linkedin_url && <Row label={tr.dashboard.laliderProfile.linkedin} value={selectedProfile.linkedin_url} link />}
                  {selectedProfile.diversity && (
                    <div className="rounded-lg ring-1 ring-blue-100 bg-blue-50/50 p-3 space-y-2">
                      <p className="text-xs font-semibold text-blue-900 uppercase tracking-wide">{a.diversityCensus}</p>
                      {selectedProfile.diversity.gender && <Row label={a.gender} value={selectedProfile.diversity.gender} />}
                      {selectedProfile.diversity.gender_identity && <Row label={a.genderIdentity} value={selectedProfile.diversity.gender_identity} />}
                      {selectedProfile.diversity.sexual_orientation && <Row label={a.sexualOrientation} value={selectedProfile.diversity.sexual_orientation} />}
                      {selectedProfile.diversity.race_color && <Row label={a.raceColor} value={selectedProfile.diversity.race_color} />}
                    </div>
                  )}
                </>
              )}

              {selectedProfile.role === "company" && (
                <>
                  {selectedProfile.company_name && <Row label={tr.dashboard.companyProfile.company} value={selectedProfile.company_name} />}
                  {selectedProfile.location && <Row label={tr.dashboard.companyProfile.headquarters} value={selectedProfile.location} />}
                  {selectedProfile.website && <Row label={tr.dashboard.companyProfile.website} value={selectedProfile.website} link />}
                  {selectedProfile.linkedin_url && <Row label={tr.dashboard.laliderProfile.linkedin} value={selectedProfile.linkedin_url} link />}
                  {selectedProfile.company_description && <Row label={a.whatTheyDo} value={selectedProfile.company_description} />}
                  {selectedProfile.bio && <Row label={a.whyJoin} value={selectedProfile.bio} />}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, link }: { label: string; value: string; link?: boolean }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
      {link ? (
        <a href={value} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">{value}</a>
      ) : (
        <p className="text-gray-800 whitespace-pre-wrap">{value}</p>
      )}
    </div>
  );
}
