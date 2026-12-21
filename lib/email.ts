import { Resend } from "resend";

const FROM = process.env.RESEND_FROM_EMAIL ?? "LaLa Match <noreply@lalamatch.org>";
const ADMIN_NOTIFY_EMAILS = ["paloma.flores@somoslala.org", "analidia.schroeder@somoslala.org"];

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendCompanyRegistrationNotification({
  companyName,
  contactName,
  companyDescription,
  website,
  linkedinUrl,
}: {
  companyName: string;
  contactName: string;
  companyDescription: string | null;
  website: string | null;
  linkedinUrl: string | null;
}) {
  await getResend().emails.send({
    from: FROM,
    to: ADMIN_NOTIFY_EMAILS,
    subject: `New company registered on LaLa Match: ${companyName}`,
    html: `
      <h2>A new company has registered on LaLa Match</h2>
      <p><strong>Company:</strong> ${companyName}</p>
      <p><strong>Contact person:</strong> ${contactName}</p>
      ${companyDescription ? `<p><strong>Description:</strong> ${companyDescription}</p>` : ""}
      ${website ? `<p><strong>Website:</strong> <a href="${website}">${website}</a></p>` : ""}
      ${linkedinUrl ? `<p><strong>LinkedIn:</strong> <a href="${linkedinUrl}">${linkedinUrl}</a></p>` : ""}
      <p>Go to the <a href="https://lalamatch.org/admin">admin portal</a> to review and approve this company.</p>
    `,
  });
}

type EmailLocale = "en" | "pt" | "es";

// The app's languages; anything else (or nothing recorded) falls back to English.
export function toEmailLocale(locale: unknown): EmailLocale {
  return locale === "pt" || locale === "es" ? locale : "en";
}

const APPROVAL_COPY = {
  en: { subject: "Your LaLa Match account has been approved", heading: "Welcome to LaLa Match, {company}!", body1: "Your company account has been reviewed and approved by the LALA team.", body2: "You can now log in and start posting positions to connect with LALideres.", cta: "Go to your dashboard →", signoff: "The LALA Team", fallbackCompany: "your company" },
  pt: { subject: "Sua conta no LaLa Match foi aprovada", heading: "Bem-vindo ao LaLa Match, {company}!", body1: "Sua conta empresarial foi revisada e aprovada pela equipe da LALA.", body2: "Agora você pode entrar e começar a publicar vagas para se conectar com LALideres.", cta: "Ir para o seu painel →", signoff: "A Equipe LALA", fallbackCompany: "sua empresa" },
  es: { subject: "Tu cuenta de LaLa Match fue aprobada", heading: "¡Bienvenido a LaLa Match, {company}!", body1: "Tu cuenta empresarial ha sido revisada y aprobada por el equipo de LALA.", body2: "Ya puedes iniciar sesión y comenzar a publicar posiciones para conectarte con LALideres.", cta: "Ir a tu panel →", signoff: "El Equipo LALA", fallbackCompany: "tu empresa" },
} as const;

export async function sendCompanyApprovalEmail({
  toEmail,
  companyName,
  locale,
}: {
  toEmail: string;
  companyName: string | null;
  locale: string;
}) {
  const copy = APPROVAL_COPY[toEmailLocale(locale)];
  await getResend().emails.send({
    from: FROM,
    to: toEmail,
    subject: copy.subject,
    html: `
      <h2>${copy.heading.replace("{company}", companyName || copy.fallbackCompany)}</h2>
      <p>${copy.body1}</p>
      <p>${copy.body2}</p>
      <p><a href="https://lalamatch.org/dashboard">${copy.cta}</a></p>
      <p>${copy.signoff}</p>
    `,
  });
}

const RESET_COPY = {
  en: { subject: "Reset your LaLa Match password", heading: "Reset your password", body: "We received a request to reset the password for your LaLa Match account. Click the link below to choose a new one. The link expires in 1 hour.", cta: "Choose a new password →", ignore: "If you didn't ask for this, you can ignore this email — your password won't change.", signoff: "The LALA Team" },
  pt: { subject: "Redefina sua senha do LaLa Match", heading: "Redefina sua senha", body: "Recebemos um pedido para redefinir a senha da sua conta no LaLa Match. Clique no link abaixo para escolher uma nova. O link expira em 1 hora.", cta: "Escolher nova senha →", ignore: "Se você não fez esse pedido, ignore este e-mail — sua senha não será alterada.", signoff: "A Equipe LALA" },
  es: { subject: "Restablece tu contraseña de LaLa Match", heading: "Restablece tu contraseña", body: "Recibimos una solicitud para restablecer la contraseña de tu cuenta de LaLa Match. Haz clic en el enlace de abajo para elegir una nueva. El enlace vence en 1 hora.", cta: "Elegir nueva contraseña →", ignore: "Si no lo solicitaste, ignora este correo — tu contraseña no cambiará.", signoff: "El Equipo LALA" },
} as const;

export async function sendPasswordResetEmail({
  toEmail,
  resetUrl,
  locale,
}: {
  toEmail: string;
  resetUrl: string;
  locale: string;
}) {
  const copy = RESET_COPY[toEmailLocale(locale)];
  const { error } = await getResend().emails.send({
    from: FROM,
    to: toEmail,
    subject: copy.subject,
    html: `
      <h2>${copy.heading}</h2>
      <p>${copy.body}</p>
      <p><a href="${resetUrl}">${copy.cta}</a></p>
      <p style="color:#6b7280;font-size:13px;">${copy.ignore}</p>
      <p>${copy.signoff}</p>
    `,
  });
  if (error) throw new Error(`${error.name}: ${error.message}`);
}
