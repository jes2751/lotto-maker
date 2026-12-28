/**
 * Published reports are immutable data snapshots, not live dashboard values.
 * Add one reviewed record per report; never silently update prior results.
 */
export interface ReportSource {
  label: string;
  url: string;
}
export interface ReportComparison {
  label: string;
  unit: string;
  included: number;
  excluded: number;
}
export interface ResearchReport {
  slug: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  publicationDate: string;
  dataStart: string;
  dataEnd: string;
  roundStart: number;
  roundEnd: number;
  metricLabel: string;
  chartTitle: string;
  includedLabel: string;
  excludedLabel: string;
  observed: ReportComparison;
  theoretical: ReportComparison;
  sections: ReadonlyArray<{ heading: string; paragraphs: readonly string[] }>;
  sources: readonly ReportSource[];
}

export const researchReports = [
  {
    slug: "consecutive-numbers-1256",
    title: "로또 연속번호는 얼마나 자주 등장할까?",
    titleEn: "How often do consecutive numbers occur?",
    description: "1~1,256회 추첨 기록의 연속번호 포함 비율과 균등 추첨의 이론 확률을 비교합니다.",
    descriptionEn: "A comparison of observed and theoretical consecutive-number frequencies across 1,256 historical draws.",
    publicationDate: "2026-12-28",
    dataStart: "2002-12-07",
    dataEnd: "2026-12-26",
    roundStart: 1,
    roundEnd: 1256,
    metricLabel: "연속번호 포함 회차",
    chartTitle: "연속번호 포함 여부 비교",
    includedLabel: "포함",
    excludedLabel: "미포함",
    observed: { label: "과거 관측", unit: "회", included: 650, excluded: 606 },
    theoretical: { label: "이론 분포", unit: "조합", included: 4306680, excluded: 3838380 },
    sections: [
      {
        heading: "연구 결과",
        paragraphs: [
          "9와 10처럼 차이가 1인 번호가 한 쌍 이상 등장하는 것은 드문 현상일까요? 1회부터 1,256회까지의 자료에서는 연속번호가 포함된 추첨이 절반을 조금 넘었습니다.",
          "공정하고 균등한 추첨을 가정한 이론값과 비교했을 때 관측 비율은 약 1.12%p 낮았습니다. 이 차이만으로 추첨에 규칙이나 이상이 있다고 판단할 수는 없습니다."
        ]
      },
      {
        heading: "이론 확률 산출",
        paragraphs: [
          "1~45에서 서로 다른 6개 번호를 순서 없이 선택하는 전체 조합은 C(45, 6) = 8,145,060개입니다.",
          "연속번호가 없는 조합에서는 오름차순 번호 사이마다 최소 2의 간격이 필요합니다. 각 번호에서 순서에 따라 0, 1, 2, 3, 4, 5를 빼면 1~40 중 서로 다른 6개를 고르는 경우와 일대일로 대응합니다. 따라서 미포함 조합 수는 C(40, 6) = 3,838,380개입니다.",
          "포함 조합 수는 전체에서 미포함 조합을 뺀 4,306,680개입니다. 전체 조합 수로 나누면 연속번호 포함 이론 확률인 약 52.87%가 됩니다."
        ]
      },
      {
        heading: "자료 및 집계 방법",
        paragraphs: [
          "연구소의 공개 추첨 아카이브에서 1~1,256회 기록을 추출했습니다. 회차 중복, 본번호 6개의 개수·중복·1~45 범위를 검증하고, 보너스 번호는 제외했습니다.",
          "각 회차의 본번호를 오름차순으로 정렬해 인접한 두 번호의 차이가 1인 쌍이 하나라도 존재하면 해당 회차를 '포함'으로 한 번만 집계했습니다. 여러 연속번호 쌍이 있어도 한 회차로 계산합니다. 개인 이용자 정보와 합성 표본은 사용하지 않았습니다."
        ]
      },
      {
        heading: "해석의 한계",
        paragraphs: [
          "이 연구는 공개 아카이브를 전수 검증한 기술통계입니다. 동행복권 원자료의 모든 행을 개별 대조한 것은 아니며, 표본 범위 밖의 결과는 포함하지 않습니다.",
          "패턴은 여러 조합을 묶은 범주입니다. 서로 다른 범주의 등장 비율이 다르더라도 공정한 추첨에서 개별 6개 번호 조합의 확률은 동일합니다. 이 자료는 확률 교육용이며, 다음 추첨 예측이나 번호 추천이 아닙니다."
        ]
      }
    ],
    sources: [
      { label: "동행복권 · 회차별 공식 추첨 결과", url: "https://www.dhlottery.co.kr/lt645/winNumber" },
      { label: "동행복권 · 추첨 및 확률 안내", url: "https://www.dhlottery.co.kr/lt645/intro" },
      { label: "OpenStax · 조합의 수학적 원리", url: "https://openstax.org/books/contemporary-mathematics/pages/7-3-combinations" },
      { label: "연구소 공개 아카이브 · 분석 기준 버전", url: "https://github.com/jes2751/lotto-maker/blob/4f7ece523f8746ef6741d616f8b9b13b5dde58ae/src/lib/data/local-draws.ts" }
    ]
  }
] as const satisfies readonly ResearchReport[];

export function getResearchReport(slug: string): ResearchReport | undefined {
  return researchReports.find(report => report.slug === slug);
}

export function listResearchReports(reports: readonly ResearchReport[] = researchReports): ResearchReport[] {
  return [...reports].sort((a, b) => b.publicationDate.localeCompare(a.publicationDate) || a.slug.localeCompare(b.slug));
}

export function reportPath(slug: string): string {
  return `/research/reports/${slug}`;
}

export function comparisonTotal(comparison: ReportComparison): number {
  return comparison.included + comparison.excluded;
}

export function includedPercent(comparison: ReportComparison): number {
  return comparison.included / comparisonTotal(comparison) * 100;
}
