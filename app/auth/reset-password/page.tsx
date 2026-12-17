import { ResetPasswordForm } from "./reset-password-form";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { token_hash } = await searchParams;
  return <ResetPasswordForm tokenHash={typeof token_hash === "string" ? token_hash : null} />;
}
