import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";

export async function GET(req: Request) {
  const { admin, response } = await requireAdminApi(req);
  if (response) return response;

  return NextResponse.json({
    user: {
      id: admin.id,
      username: admin.username,
    },
  });
}
