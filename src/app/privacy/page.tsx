import type { Metadata } from "next";

import { createPageMetadata } from "@/lib/site";
import { headers } from "next/headers";
import { getSupportConfig } from "@/lib/support/config";
import { AD_REVIEW_HOLD } from "@/components/ads/review-hold";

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
function sectionsFor(general:boolean, rights:boolean, operator:string, procedure:string, privacyNotice:string) { return [
  {
    title: "1. 개인정보 처리의 목적 및 범위",
    body: [
      "Lotto Maker Lab은 별도의 회원가입이나 로그인 절차 없이 이용할 수 있는 웹 서비스입니다. 회원 계정에 필요한 성명, 전화번호, 주소 등의 직접 식별 정보를 입력하도록 요구하지 않습니다.",
      "서비스 이용 과정에서 처리되는 정보는 기능 제공, 이용 통계의 산출, 오류 대응 및 서비스 보안에 활용될 수 있습니다."
    ]
  },
  {
    title: "2. 처리 항목 및 수집 방법",
    body: [
      "접속 로그 및 기기 정보: 서비스 요청 처리 과정에서 IP 주소, 접속 시각, 요청 경로, 브라우저 및 기기 정보 등이 처리될 수 있습니다. 실제 서버 로그의 저장 범위와 보유기간은 운영 환경 설정에 따라 달라질 수 있습니다.",
      "생성 기능: 번호와 설정 조건의 처리는 이용자 기기에서 수행합니다. 이 버전은 브라우저 식별값이나 생성 기록을 새로 서버에 전송·저장하지 않습니다. 이전 버전에서 보관된 기록의 현황은 별도 확인이 필요합니다.",
      "회차 대조 기능은 공식 회차 자료를 이용해 기기에서 처리하며 입력한 번호를 서버에 전송하거나 저장하지 않습니다. 페이지 접속 로그는 운영 환경 설정에 따라 발생할 수 있습니다.",
      "공개 생성 통계 화면은 기존에 저장된 집계만 표시하며 신규 생성 기록 수집 및 갱신은 중단합니다. 집계 대상은 사이트에 기록된 생성 세트이며, 실제 구매 건수나 고유 이용자 수를 의미하지 않습니다."
    ]
  },
  {
    title: "3. 쿠키 및 브라우저 저장 기술",
    body: [
      "QR 사진 및 카메라 판독은 공식 티켓 형식과 실제 기기 검증이 완료될 때까지 제공하지 않습니다. QR 사진, 코드 내용, 검증번호를 입력하거나 공유하지 마세요.",
      "쿠키(Cookie)는 화면 테마 등 이용 환경 설정을 저장하는 데 사용됩니다. 로컬 저장소(Local Storage)는 이용자가 직접 저장한 생성 기록을 보관하는 데 사용됩니다. 이전 버전에서 남은 로컬 데이터는 브라우저 설정에서 삭제할 수 있습니다.",
      "이용자는 브라우저 설정에서 쿠키와 로컬 저장소를 삭제하거나 저장을 제한할 수 있습니다. 이 경우 저장된 설정 또는 기록이 초기화될 수 있으며, 서버에 보관된 기록까지 함께 삭제되는 것은 아닙니다."
    ]
  },
  {
    title: "4. 외부 서비스 및 제3자 데이터 처리",
    body: [
      "서버 데이터 저장에 Google Firebase의 Cloud Firestore를 이용하는 구성이 포함되어 있습니다. 이 버전의 웹 애플리케이션에는 Google Analytics 추적 스크립트를 실행하는 코드가 없습니다. 외부 호스팅 서비스의 로그 설정과 이미 운영 중인 버전은 별도로 확인해야 합니다.",
      AD_REVIEW_HOLD
        ? "Google AdSense 광고 게재 및 광고 스크립트 실행은 광고 운영 검토가 끝날 때까지 비활성화되어 있습니다. 광고 관련 코드가 있다는 사실만으로 광고 심사 통과 또는 광고 데이터 수집이 시작되었음을 의미하지 않습니다."
        : "Google AdSense 광고 기능이 활성화되는 경우 실제 광고 게재 및 개인정보 처리 범위는 운영 설정에 따라 달라질 수 있습니다.",
      "향후 광고 서비스가 활성화되면 Google 및 제3자 광고 사업자가 광고 제공과 측정을 위해 쿠키, 웹 비콘, IP 주소 또는 기타 식별자를 이용할 수 있습니다. 맞춤형 광고가 제공되는 경우 이전 웹사이트 방문 정보가 사용될 수 있습니다.",
      "Google의 데이터 처리 방식은 [Google 파트너 사이트 및 앱에서의 데이터 사용](https://policies.google.com/technologies/partner-sites?hl=ko)에서 확인할 수 있습니다. 이용자는 [Google 광고 설정](https://adssettings.google.com/) 및 [제3자 광고 설정](https://www.aboutads.info/)을 이용해 제공되는 맞춤형 광고 설정을 관리할 수 있습니다."
    ]
  },
  {
    title: "5. 개인정보 보유·이용 및 파기 관련 안내",
    body: [
      "서버에 보관되는 생성 기록, 접속 로그 등은 정보 유형과 운영 목적에 따라 보유기간과 파기 절차가 달라질 수 있습니다. 구체적인 보유기간, 파기 기준, 백업 및 제3자 제공 범위는 운영 환경을 확인한 후 명시할 예정입니다.",
      "브라우저 데이터 삭제는 이용자의 기기 내 저장 정보에 적용됩니다.",
      rights ? "개인정보 권리 행사 요청은 별도 접수 후 본인 또는 대리인 확인 및 안전한 응답 절차를 따릅니다. 조회 코드는 상태 확인용이며 본인 확인 수단은 아닙니다." : "서버 보관 기록의 열람, 정정·삭제, 처리정지, 동의 철회 등 개인정보 권리 행사와 관련한 정식 지원 채널은 준비 중이며, 접수 기능이 운영되고 있지 않습니다.",
      general ? "일반 건의의 분류, 관련 화면, 자유기재 내용과 접수 시각을 전용 D1 저장소에 보관하며 30일이 지나면 조회에서 제외하고 파기 절차를 진행합니다. 일반 건의에는 개별 응답하지 않습니다." : "일반 건의 접수는 운영되지 않습니다."
    ]
  },
  {
    title: "6. 정보주체 문의 및 정책 변경",
    body: [
      "문의 및 권리 행사 채널 상태는 [문의 및 운영 안내](https://lotto-maker.cloud/contact)에서 확인할 수 있습니다.",
      general || rights ? `처리 담당: ${operator}. 접수 기능을 운영하는 경우 보안 확인을 위해 Cloudflare Turnstile을 이용하며 생성 기록과 별도로 처리합니다. 자유기재란에 개인정보나 비밀정보를 입력하지 마세요.` : "현재 실제 접수 또는 조회를 제공하지 않습니다. 정식 채널이 개설되면 담당자 연락처와 권리 행사 방법을 안내할 예정입니다.",
      general || rights ? privacyNotice : "추가 접수 기능은 아직 운영되지 않습니다.",
      rights ? `권리 행사 절차 및 안전한 응답 방법: ${procedure}` : "권리 행사 담당자 연락 수단, 확인·응답, 보유 및 파기 절차는 확정 후 공개할 예정입니다.",
      "개인정보 처리 항목, 외부 서비스 또는 운영 정책이 변경되는 경우 관련 내용을 이 페이지에 반영합니다."
    ]
  }
]; }

export default async function PrivacyPage() {
  const config=getSupportConfig();
  const h=config?await headers():null;
  const ready=h?.get("host")===config?.hostname&&config&&(config.general||config.rights)?config:null;
  const sections=sectionsFor(ready?.general??false,ready?.rights??false,ready?.operator??"",ready?.rightsProcedure??"",ready?.privacyNotice??"");
  return (
    <div className="mx-auto flex max-w-4xl info-reading flex-col gap-4 px-4 py-6 sm:gap-8 sm:px-6 sm:py-12">
      <section className="panel">
        <p className="eyebrow">Privacy</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl text-white">개인정보처리방침</h1>
        <p className="mt-4 leading-8 text-slate-300">
          이 방침은 개인정보 처리 목적 및 항목, 브라우저 저장 기술과 외부 서비스 이용에 관한 기준을 안내합니다.
          확인이 필요한 운영 항목은 별도로 명시합니다.
        </p>
      </section>

      {sections.map((section) => (
        <section key={section.title} className="panel">
          <h2 className="text-xl font-semibold sm:text-2xl text-white">{section.title}</h2>
          <div className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
            {section.body.map((item) => (
              <p key={item}>{item.split(/(\[[^\]]+\]\(https:\/\/[^)]+\))/g).map((part, index) => {
                const link = /^\[([^\]]+)\]\((https:\/\/[^)]+)\)$/.exec(part);
                return link ? <a key={index} href={link[2]} className="underline text-teal">{link[1]}</a> : part;
              })}</p>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
