import { redirect } from "next/navigation";
import { login } from "@/app/actions/auth";
import { AuthForm, AuthShell } from "@/components/auth-form";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  if (await getUser()) redirect("/");
  const sp = await searchParams;
  const noUsers = (await db.user.count()) === 0;
  return (
    <AuthShell title="Welcome back" subtitle={sp.reset ? "Password updated — log in with the new one." : "Pick up exactly where you left off."}>
      <AuthForm
        action={login}
        submit="Log in"
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
        ]}
        footer={[
          ...(noUsers || process.env.ALLOW_SIGNUP === "true" ? [{ text: "New here?", href: "/signup", link: "Create account" }] : []),
          { text: "Forgot password?", href: "/reset", link: "Reset it" },
        ]}
      />
    </AuthShell>
  );
}
