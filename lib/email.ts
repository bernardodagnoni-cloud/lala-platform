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

export async function sendCompanyApprovalEmail({
  toEmail,
  companyName,
}: {
  toEmail: string;
  companyName: string;
}) {
  await getResend().emails.send({
    from: FROM,
    to: toEmail,
    subject: "Your LaLa Match account has been approved / Sua conta foi aprovada / Tu cuenta fue aprobada",
    html: `
      <h2>Welcome to LaLa Match, ${companyName}!</h2>
      <p>Your company account has been reviewed and approved by the LALA team.</p>
      <p>You can now log in and start posting positions to connect with LALideres.</p>
      <p><a href="https://lalamatch.org/dashboard">Go to your dashboard →</a></p>
      <p>The LALA Team</p>

      <hr style="margin: 32px 0; border: none; border-top: 1px solid #e5e7eb;" />

      <h2>Bem-vindo ao LaLa Match, ${companyName}!</h2>
      <p>Sua conta empresarial foi revisada e aprovada pela equipe da LALA.</p>
      <p>Agora você pode entrar e começar a publicar vagas para se conectar com LALideres.</p>
      <p><a href="https://lalamatch.org/dashboard">Ir para o seu painel →</a></p>
      <p>A Equipe LALA</p>

      <hr style="margin: 32px 0; border: none; border-top: 1px solid #e5e7eb;" />

      <h2>¡Bienvenido a LaLa Match, ${companyName}!</h2>
      <p>Tu cuenta empresarial ha sido revisada y aprobada por el equipo de LALA.</p>
      <p>Ya puedes iniciar sesión y comenzar a publicar posiciones para conectarte con LALideres.</p>
      <p><a href="https://lalamatch.org/dashboard">Ir a tu panel →</a></p>
      <p>El Equipo LALA</p>
    `,
  });
}

const RESET_COPY = {
  en: { subject: "Reset your LaLa Match password", heading: "Reset your password", body: "We received a request to reset the password for your LaLa Match account. Click the link below to choose a new one. The link expires in 1 hour.", cta: "Choose a new password →", ignore: "If you didn't ask for this, you can ignore this email — your password won't change." },
  pt: { subject: "Redefina sua senha do LaLa Match", heading: "Redefina sua senha", body: "Recebemos um pedido para redefinir a senha da sua conta no LaLa Match. Clique no link abaixo para escolher uma nova. O link expira em 1 hora.", cta: "Escolher nova senha →", ignore: "Se você não fez esse pedido, ignore este e-mail — sua senha não será alterada." },
  es: { subject: "Restablece tu contraseña de LaLa Match", heading: "Restablece tu contraseña", body: "Recibimos una solicitud para restablecer la contraseña de tu cuenta de LaLa Match. Haz clic en el enlace de abajo para elegir una nueva. El enlace vence en 1 hora.", cta: "Elegir nueva contraseña →", ignore: "Si no lo solicitaste, ignora este correo — tu contraseña no cambiará." },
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
  const copy = RESET_COPY[locale as keyof typeof RESET_COPY] ?? RESET_COPY.en;
  const { error } = await getResend().emails.send({
    from: FROM,
    to: toEmail,
    subject: copy.subject,
    html: `
      <h2>${copy.heading}</h2>
      <p>${copy.body}</p>
      <p><a href="${resetUrl}">${copy.cta}</a></p>
      <p style="color:#6b7280;font-size:13px;">${copy.ignore}</p>
      <p>The LALA Team</p>
    `,
  });
  if (error) throw new Error(`${error.name}: ${error.message}`);
}
