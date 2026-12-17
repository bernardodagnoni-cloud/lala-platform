import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { syntheticEmail } from "@/lib/synthetic-email";
import { describeError } from "@/lib/describe-error";
import { sendPasswordResetEmail } from "@/lib/email";

// Always answers { ok: true } for a well-formed request, whether or not an
// account was found, so the form can't be used to probe which LALA IDs or
// emails exist. Failures are logged server-side only.
export async function POST(request: NextRequest) {
  const { identifier, locale } = await request.json();
  const raw = typeof identifier === "string" ? identifier.trim() : "";
  if (!raw) return NextResponse.json({ error_code: "missing_lala_id" }, { status: 400 });

  const admin = createAdminClient();

  // LaLíderes sign in with a synthetic @lalaplatform.internal address that can't
  // receive mail, so their link goes to the contact email on their profile.
  // Companies and admins sign in with a real email, which receives it directly.
  let authEmail: string;
  let deliverTo: string | null;
  try {
    if (raw.includes("@")) {
      const { data, error } = await admin
        .from("profiles")
        .select("lala_id")
        .ilike("contact_email", raw.replace(/[\\%_]/g, "\\$&"))
        .not("lala_id", "is", null)
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      authEmail = data?.lala_id ? syntheticEmail(data.lala_id) : raw.toLowerCase();
      deliverTo = raw;
    } else {
      const { data, error } = await admin
        .from("profiles")
        .select("contact_email")
        .eq("lala_id", raw)
        .maybeSingle();
      if (error) throw error;
      authEmail = syntheticEmail(raw);
      deliverTo = data?.contact_email ?? null;
    }
  } catch (e) {
    console.error(`[auth/forgot-password] profile lookup failed: ${describeError(e)}`);
    return NextResponse.json({ error_code: "server_error" }, { status: 503 });
  }

  if (!deliverTo) {
    console.warn("[auth/forgot-password] no contact email on file for requested LALA ID");
    return NextResponse.json({ ok: true });
  }

  const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: "recovery", email: authEmail });
  if (linkError || !link?.properties?.hashed_token) {
    // Most commonly "user not found" — deliberately indistinguishable to the client.
    console.warn(`[auth/forgot-password] generateLink failed: ${linkError ? describeError(linkError) : "no token"}`);
    return NextResponse.json({ ok: true });
  }

  const resetUrl = `${request.nextUrl.origin}/auth/reset-password?token_hash=${encodeURIComponent(link.properties.hashed_token)}`;

  if (!process.env.RESEND_API_KEY && process.env.NODE_ENV !== "production") {
    console.info(`[auth/forgot-password] RESEND_API_KEY not set; dev reset link: ${resetUrl}`);
    return NextResponse.json({ ok: true });
  }

  try {
    await sendPasswordResetEmail({ toEmail: deliverTo, resetUrl, locale: typeof locale === "string" ? locale : "en" });
  } catch (e) {
    console.error(`[auth/forgot-password] sending reset email failed: ${describeError(e)}`);
    return NextResponse.json({ error_code: "server_error" }, { status: 503 });
  }

  return NextResponse.json({ ok: true });
}
