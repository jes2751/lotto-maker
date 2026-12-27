import Link from "next/link";

import { siteConfig } from "@/lib/site";

const content = {
  introLabel: "Lotto Maker Lab",
  introTitle: "결과, 생성, 통계, 가이드를 각각 분리해서 보여주는 로또 서비스",
  introDescription:
    "사용자가 먼저 필요한 정보를 보고, 그다음에 설명과 가이드를 천천히 살펴볼 수 있도록 구성했습니다. 제품 페이지와 가이드 페이지는 역할을 나눠서 운영합니다.",
  introNote:
    "과거 추첨 결과와 생성 통계는 다음 당첨을 예측하거나 당첨을 보장하지 않습니다.",
  linkGroups: [
    {
      title: "서비스",
      links: [
        { href: "/generate", label: "번호 생성" },
        { href: "/draws", label: "회차 보기" },
        { href: "/stats", label: "통계" },
        { href: "/generated-stats", label: "사이트 생성 통계" },
        { href: "/guides", label: "가이드" }
      ]
    },
    {
      title: "정책",
      links: [
        { href: "/about", label: "About" },
        { href: "/privacy", label: "개인정보처리방침" },
        { href: "/terms", label: "이용약관" },
        { href: "/faq", label: "FAQ" },
        { href: "/contact", label: "문의하기" },
        { href: "/policies/ads", label: "광고 정책" }
      ]
    }
  ],
  bottom: `© ${new Date().getFullYear()} ${siteConfig.name}.`
} as const;

export function SiteFooter() {
  return (
    <footer className="relative z-10 mt-4 pt-2 sm:mt-16 sm:pt-10">
      <div className="mx-auto max-w-6xl px-4 pb-6 sm:px-6 sm:pb-10">
        <div className="panel grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-[1.4fr_1fr_1fr] md:gap-10">
          <section className="col-span-2 min-w-0 max-w-lg md:col-span-1">
            <p className="font-outfit text-[0.78rem] font-bold uppercase tracking-[0.2em] text-teal/85">
              {content.introLabel}
            </p>
            <h2 className="mt-3 max-w-md text-xl font-bold leading-snug text-white">{content.introTitle}</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">{content.introDescription}</p>
            <p className="mt-4 text-sm text-slate-400">{content.introNote}</p>
          </section>

          {content.linkGroups.map((group) => (
            <nav key={group.title} aria-label={group.title} className="min-w-0 md:ml-auto">
              <p className="text-sm font-bold text-white">{group.title}</p>
              <ul className="mt-3 flex flex-col gap-1 sm:mt-4 sm:gap-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-flex min-h-[32px] items-center text-sm text-slate-300 transition hover:text-white break-keep [overflow-wrap:anywhere] sm:min-h-0">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-white/5 bg-ink/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 sm:gap-3 sm:px-6 sm:py-5 text-xs text-slate-400 md:flex-row md:items-center md:justify-between">
          <p>{content.bottom}</p>
          <p className="font-outfit font-medium tracking-[0.16em] text-slate-300">{siteConfig.domain}</p>
        </div>
      </div>
    </footer>
  );
}
