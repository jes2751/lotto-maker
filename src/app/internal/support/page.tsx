import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getSupportConfig } from "@/lib/support/config";
import { verifyOwner } from "@/lib/support/security";
import { AdminPanel } from "@/components/support/admin-panel";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"비공개 문의 관리",robots:{index:false,follow:false}};
export default async function AdminPage(){
  const config=getSupportConfig(), h=await headers();
  if(!config||h.get("host")!==config.hostname||!await verifyOwner(config,new Headers(h)))notFound();
  // Records are fetched by POST; they are never included in the RSC page payload.
  return <div className="research-home mx-auto flex max-w-4xl flex-col gap-4 p-4">
    <header className="research-intro"><h1>문의 관리</h1><p>운영자 전용. 민감정보는 승인된 별도 절차로 확인합니다.</p></header>
    <AdminPanel general={config.general} rights={config.rights}/>
  </div>;
}
