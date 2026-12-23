import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";

async function AdminGate() {
  await connection();
  const session = await getServerSession();
  if (!session) redirect("/admin/login");
  return <AdminShell username={session.username} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-bg p-6 text-sm text-muted">
          Loading admin panel...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
