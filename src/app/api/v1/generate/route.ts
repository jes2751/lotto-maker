import { jsonError } from "@/lib/http";

// Generation is local. Do not read request data, identify clients or write records.
export async function POST(_request: Request) {
  return jsonError("LOCAL_GENERATION_ONLY", "번호 생성은 기기에서만 제공됩니다.", 410);
}
