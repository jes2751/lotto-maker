import type { Metadata } from "next";
import { headers } from "next/headers";
import { createPageMetadata } from "@/lib/site";
import { getSupportEnv,parsePublishedPolicy,publicSupportState } from "@/lib/support/config";
import { ContactView } from "@/components/support/contact-view";
export const dynamic="force-dynamic";
export const metadata: Metadata = createPageMetadata({
  locale:"ko",path:"/contact",titleKo:"문의 / 운영 안내",titleEn:"Contact & Operations",
  descriptionKo:"일반 건의와 개인정보 권리 행사 채널의 운영 상태를 안내합니다.",
  descriptionEn:"Operational notes for suggestions and privacy rights."
});
export default async function ContactPage(){
  const env=getSupportEnv();
  const h=parsePublishedPolicy(env)?await headers():null;
  return <ContactView state={publicSupportState(env,h?.get("host")??null)} />;
}
