import { getServerT } from "@/lib/i18n/server";
import PreviewShell from "../PreviewShell";
import EmptyForms from "./EmptyForms";

// Admin-only preview of the forms a new company fills in, for when no real companies exist yet.
export default async function EmptyFormsPreviewPage() {
  const { t } = await getServerT();
  return (
    <PreviewShell
      companyName="a new company"
      backHref="/admin?tab=company-view"
      backLabel="← Back to admin"
      brandLabel={t.common.lalaPlatform}
    >
      <main className="max-w-2xl mx-auto p-6">
        <EmptyForms />
      </main>
    </PreviewShell>
  );
}
