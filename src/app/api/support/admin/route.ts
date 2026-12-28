import { getSupportConfig } from "@/lib/support/config";
import { adminSupport } from "@/lib/support/handlers";
export const dynamic = "force-dynamic";
export async function POST(request:Request) {
  return adminSupport(request,getSupportConfig());
}
