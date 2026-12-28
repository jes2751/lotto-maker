"use client";

import Link from "next/link";
import { BrandMark } from "@/components/brand/brand-mark";
import { usePathname } from "next/navigation";

const primaryNavigation = [
  { href: "/generate", label: "생성기" },
  { href: "/check", label: "당첨 확인" },
  { href: "/draws", label: "회차" },
  { href: "/stats", label: "통계 허브" },
  { href: "/generated-stats", label: "사이트 생성 통계" },
  { href: "/guides", label: "가이드" }
] as const;

export function SiteHeader() {
  const pathname = usePathname() ?? "";

  function isActive(href: string) {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="research-header border-b border-white/10 bg-ink/95 md:sticky md:top-0 md:z-50">
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="research-brand">
            <BrandMark className="research-brand-mark" />
            <span className="research-brand-wordmark">
              <span>로또 데이터 연구소</span>
              <span className="research-brand-subtitle">Lotto Maker Lab</span>
            </span>
          </Link>
          <nav aria-label="주 메뉴" className="research-nav">
            {primaryNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="research-nav-link min-h-[44px]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
