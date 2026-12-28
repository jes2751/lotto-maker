import { getSupportConfig } from "@/lib/support/config";
import { submitSupport } from "@/lib/support/handlers";
export const dynamic = "force-dynamic";
export async function POST(request:Request) {
  return submitSupport(request,getSupportConfig());
}
