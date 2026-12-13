import { resetPassword } from "@/app/actions/auth";
import { AuthForm, AuthShell } from "@/components/auth-form";

export const metadata = { title: "Choose a new password" };

export default async function ResetTokenPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <AuthShell title="Choose a new password" subtitle="All other sessions will be signed out.">
      <AuthForm action={resetPassword} submit="Set password" hidden={{ token }}
        fields={[{ name: "password", label: "New password", type: "password", autoComplete: "new-password" }]} />
    </AuthShell>
  );
}
