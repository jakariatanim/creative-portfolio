import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";

async function LoginGate() {
  await connection();
  const session = await getServerSession();
  if (session) redirect("/admin");
  return <LoginForm />;
}

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-6">
      <Suspense fallback={<div className="text-sm text-muted">Loading...</div>}>
        <LoginGate />
      </Suspense>
    </main>
  );
}
