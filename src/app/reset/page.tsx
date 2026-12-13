import { requestReset } from "@/app/actions/auth";
import { AuthForm, AuthShell } from "@/components/auth-form";

export const metadata = { title: "Reset password" };

export default function ResetRequestPage() {
  return (
    <AuthShell title="Reset password" subtitle="We'll email you a one-hour reset link.">
      <AuthForm action={requestReset} submit="Send reset link" fields={[{ name: "email", label: "Email", type: "email" }]}
        footer={[{ text: "Remembered it?", href: "/login", link: "Log in" }]} />
    </AuthShell>
  );
}
