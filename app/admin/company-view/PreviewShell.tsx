import Link from "next/link";
import Image from "next/image";
import { LanguageSwitcher } from "@/components/language-switcher";
import { GoldStar, BlueSparkle } from "@/components/brand-icons";

// Wraps an admin preview of the company experience: an admin banner on top,
// then the same nav bar a company user sees (minus actions that would act as them).
export default function PreviewShell({
  companyName,
  backHref,
  backLabel,
  brandLabel,
  bannerLabel,
  bannerText,
  children,
}: {
  bannerLabel: string;
  bannerText: string;
  companyName: string;
  backHref: string;
  backLabel: string;
  brandLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-amber-100 border-b border-amber-300 px-6 py-2 flex items-center justify-between text-sm text-amber-900">
        <span>
          <span className="font-semibold">{bannerLabel}</span> {bannerText.replace("{name}", companyName)}
        </span>
        <Link href={backHref} className="font-medium hover:underline">{backLabel}</Link>
      </div>

      <nav className="bg-blue-950 px-6 py-4 flex items-center justify-between relative overflow-hidden">
        <GoldStar className="absolute -top-5 right-40 w-20 h-20 opacity-[0.08] rotate-12 pointer-events-none select-none" />
        <BlueSparkle className="absolute -bottom-5 right-6 w-16 h-16 opacity-[0.22] pointer-events-none select-none" />
        <span className="flex items-center gap-2 font-brand text-xl text-white">
          <Image src="/lala-logo.png" alt="LALA" width={32} height={32} className="rounded-sm" />
          {brandLabel}
        </span>
        <div className="flex items-center gap-4">
          <LanguageSwitcher className="text-white" />
          <span className="text-sm text-blue-200">{companyName}</span>
        </div>
      </nav>
      <div className="h-1 w-full" style={{ background: "linear-gradient(to right, #1e3a8a, #3C35DE, #FFC200)" }} />

      {children}
    </div>
  );
}

export function ScoreBadge({ score }: { score: number }) {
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
