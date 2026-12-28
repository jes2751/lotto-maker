import type { Metadata } from "next";

export type SiteLocale = "ko" | "en";

export const siteConfig = {
  name: "Lotto Maker Lab",
  logoName: "Lotto Maker Lab",
  seoNameKo: "로또 데이터 연구소",
  domain: "lotto-maker.cloud",
  defaultUrl: "https://lotto-maker.cloud",
  descriptionKo:
    "공식 로또 추첨 기록, 역대 당첨번호 통계, 이론 확률과 합성 표본을 비교하는 교육용 연구소입니다. 번호 생성 및 대조는 이용자 기기에서 처리합니다.",
  descriptionEn:
    "Educational lottery research using official historical draw records, theoretical probability, and synthetic samples. Number generation and comparison run locally on the device.",
  keywordsKo: [
    "로또",
    "로또 번호",
    "로또 번호 생성기",
    "번호 생성기",
    "로또 통계",
    "로또 당첨번호",
    "로또 회차",
    "로또 데이터 연구소",
    "로또 확률",
    "한국 로또",
    "당첨번호 조회"
  ],
  keywordsEn: [
    "Lotto",
    "Lotto number generator",
    "draw lookup",
    "lotto statistics",
    "lottery probability",
    "synthetic samples",
    "historical draw records"
  ]
};

export function getSiteUrl() {
  const value = process.env.NEXT_PUBLIC_SITE_URL || siteConfig.defaultUrl;
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

export function getAbsoluteUrl(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getSiteUrl()}${normalizedPath}`;
}

export function getSiteDisplayName(locale: SiteLocale) {
  return locale === "ko" ? siteConfig.seoNameKo : siteConfig.name;
}

export function getSiteKeywords(locale: SiteLocale) {
  return locale === "ko" ? siteConfig.keywordsKo : siteConfig.keywordsEn;
}

interface PageMetadataInput {
  locale: SiteLocale;
  titleKo: string;
  titleEn: string;
  descriptionKo: string;
  descriptionEn: string;
  path?: string;
}

export function createPageMetadata({
  locale,
  titleKo,
  titleEn,
  descriptionKo,
  descriptionEn,
  path = "/"
}: PageMetadataInput): Metadata {
  const siteName = getSiteDisplayName(locale);
  const title = locale === "ko" ? `${titleKo} | ${siteName}` : `${titleEn} | ${siteName}`;
  const description = locale === "ko" ? descriptionKo : descriptionEn;
  const canonical = getAbsoluteUrl(path);

  return {
    title,
    description,
    keywords: getSiteKeywords(locale),
    alternates: {
      canonical,
      languages: {
        "ko-KR": canonical
      }
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName,
      locale: locale === "ko" ? "ko_KR" : "en_US",
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      title,
      description
    }
  };
}
