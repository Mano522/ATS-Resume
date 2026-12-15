import { connection } from "next/server";
import { demoDashboard } from "@/lib/api";
import { requireFirebaseUser } from "@/lib/firebase-admin";

export async function GET(request: Request) {
  const user = await requireFirebaseUser(request);
  if (user instanceof Response) return user;

  await connection();
  return Response.json(demoDashboard, {
    headers: { "Cache-Control": "no-store" },
  });
}
