import { redirect } from "next/navigation";
import { signup } from "@/app/actions/auth";
import { AuthForm, AuthShell } from "@/components/auth-form";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Create account" };

export default async function SignupPage() {
  if (await getUser()) redirect("/");
  return (
    <AuthShell title="Create your account" subtitle="Your preparation data stays in your own database.">
      <AuthForm
        action={signup}
        submit="Create account"
        fields={[
          { name: "name", label: "Name", autoComplete: "name", required: false },
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password (min 8 characters)", type: "password", autoComplete: "new-password" },
        ]}
        footer={[{ text: "Already have an account?", href: "/login", link: "Log in" }]}
      />
    </AuthShell>
  );
}
