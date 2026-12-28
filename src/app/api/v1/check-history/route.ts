import { NextResponse } from "next/server";

// Retired: comparison is performed in the browser. Do not read the request body.
export async function POST(_request: Request) {
  return NextResponse.json({ success: false, error: { code: "LOCAL_CHECK_ONLY", message: "회차 대조는 기기에서만 제공됩니다." } }, { status: 410 });
}
