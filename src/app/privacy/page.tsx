import type { Metadata } from "next";

import { createPageMetadata } from "@/lib/site";
import { headers } from "next/headers";
import { getSupportEnv,parsePublishedPolicy,publicSupportState } from "@/lib/support/config";
import { PrivacyView } from "@/components/support/privacy-view";

export const metadata: Metadata = {
  ...createPageMetadata({
    locale: "ko",
    path: "/privacy",
    titleKo: "개인정보처리방침",
    titleEn: "Privacy Policy",
    descriptionKo:
      "Lotto Maker Lab의 개인정보 처리 항목 및 목적, 브라우저 저장 기술, 외부 서비스 및 보유·파기 관련 안내입니다.",
    descriptionEn:
      "Privacy policy for Lotto Maker Lab covering analytics, cookies, and advertising services."
  })
};

export const dynamic = "force-dynamic";
export default async function PrivacyPage() {
  const env=getSupportEnv();
  const h=parsePublishedPolicy(env)?await headers():null;
  return <PrivacyView state={publicSupportState(env,h?.get("host")??null)} />;
}
