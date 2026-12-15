import { connection } from "next/server";
import { checkQwenHealth } from "@/lib/qwen";
import { datasetMetadata } from "@/lib/role-fit";
import { requireFirebaseUser } from "@/lib/firebase-admin";

export async function GET(request: Request) {
  const user = await requireFirebaseUser(request);
  if (user instanceof Response) return user;

  await connection();
  const health = await checkQwenHealth();
  return Response.json(
    {
      ...health,
      datasetRows: datasetMetadata.datasetRows,
      categoryCount: datasetMetadata.categoryCount,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
