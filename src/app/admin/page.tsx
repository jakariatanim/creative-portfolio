import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { VisualEditor } from "@/components/admin/visual-editor";

async function AdminGate() {
  await connection();
  const session = await getServerSession();
  if (!session) redirect("/admin/login");
  return <VisualEditor username={session.username} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-bg p-6 text-sm text-muted">
          Loading studio editor
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
