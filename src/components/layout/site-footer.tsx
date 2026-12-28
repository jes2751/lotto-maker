import Link from "next/link";

import { siteConfig } from "@/lib/site";

const content = {
  introLabel: "로또 데이터 연구소",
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
    <footer className="research-footer relative z-10 mt-2 border-t border-white/10 pt-4 sm:mt-8 sm:pt-6">
      <div className="mx-auto max-w-6xl px-4 pb-6 sm:px-6 sm:pb-10">
        <div className="grid grid-cols-2 gap-x-4 gap-y-4 md:grid-cols-[1.4fr_1fr_1fr] md:gap-8">
          <section className="col-span-2 min-w-0 max-w-lg md:col-span-1">
            <p className="text-base font-semibold text-white">
              {content.introLabel}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{content.introNote}</p>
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
