import type { ReactNode } from "react";
import Link from "next/link";

const formatNumber = new Intl.NumberFormat("ko-KR");

export function formatDrawMoney(value?: number | null) {
  return value == null ? "정보 없음" : `${formatNumber.format(value)}원`;
}

export function formatDrawWinners(value?: number | null) {
  return value == null ? "정보 없음" : `${formatNumber.format(value)}명`;
}

interface DrawNavigationLinkProps {
  href: string | null;
  className: string;
  children: ReactNode;
}

export function DrawNavigationLink({ href, className, children }: DrawNavigationLinkProps) {
  return href === null ? (
    <span aria-disabled="true" className={className}>{children}</span>
  ) : (
    <Link href={href} className={className}>{children}</Link>
  );
}
