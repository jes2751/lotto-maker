import { getSupportConfig } from "@/lib/support/config";
import { statusSupport } from "@/lib/support/handlers";
export const dynamic = "force-dynamic";
export async function POST(request:Request) {
  return statusSupport(request,getSupportConfig());
}
