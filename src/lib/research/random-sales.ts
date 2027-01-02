/** Immutable educational experiment snapshot. The browser does not run the simulation. */
export const randomSalesExperiment = {
  path: "/research/experiments/random-sales",
  title: "1억 2천만 게임을 생성하면 어떤 일이 생길까?",
  titleEn: "What happens when 120 million games are simulated?",
  description: "최근 100회 평균 판매량을 규모로 삼아 814만 가지 조합에 가상 게임을 배정하고, 한 번도 배정되지 않은 조합과 배정 횟수의 분포를 관찰했습니다.",
  descriptionEn: "An educational experiment distributing simulated games uniformly among the 8.1 million combinations, using the average volume of 100 historical draws.",
  publicationDate: "2027-01-02",
  dataStart: "2025-02-01",
  dataEnd: "2026-12-26",
  roundStart: 1157,
  roundEnd: 1256,
  roundCount: 100,
  salesGames: 12_021_998_979,
  firstPrizeGames: 1_525,
  roundsBelowExpected: 55,
  roundsAboveExpected: 45,
  minFirstPrizeGames: 6,
  maxFirstPrizeGames: 36,
  combinations: 8_145_060,
  simulatedGames: 120_219_990,
  seed: 20_270_102,
  histogram: [
    5, 62, 414, 2026, 7133, 20530, 49267, 102399, 184901, 298807,
    434084, 576343, 702855, 793415, 833338, 817890, 754545, 658350,
    541827, 424615, 316948, 224698, 153010, 99717, 62580, 37593,
    22078, 12256, 6632, 3491, 1689, 797, 420, 207, 84, 32, 12, 4, 4, 2
  ],
  sources: [
    { label: "동행복권 · 1게임 가격 및 확률 안내", url: "https://www.dhlottery.co.kr/lt645/intro" },
    { label: "로또뉴스 · 최근 100회 판매액·1등 게임 집계", url: "https://www.lottonews.kr/lotto/sales-amount/" },
    { label: "미디어인천신문 · 1220회 판매액 교차 확인", url: "https://www.mediaic.co.kr/news/articleView.html?idxno=81887" },
    { label: "연구소 아카이브 · 기준 버전", url: "https://github.com/jes2751/lotto-maker/blob/b09f1f93851bb245d5cdbfc03cccb1309cb88e91/src/lib/data/local-draws.ts" }
  ]
} as const;

const { histogram, combinations, simulatedGames } = randomSalesExperiment;
const mean = simulatedGames / combinations;

export const randomSalesSummary = {
  mean,
  observedVariance: histogram.reduce((sum, count, visits) => sum + count * (visits - mean) ** 2, 0) / combinations,
  theoreticalVariance: mean * (1 - 1 / combinations),
  belowMean: histogram.reduce((sum, count, visits) => sum + (visits < mean ? count : 0), 0),
  mode: (histogram as readonly number[]).indexOf(Math.max(...histogram)),
  maxVisits: histogram.length - 1,
  expectedFirstPrizeGames: randomSalesExperiment.salesGames / combinations,
  averageSalesGames: randomSalesExperiment.salesGames / randomSalesExperiment.roundCount,
  bins: Array.from({ length: 8 }, (_, index) => ({
    from: index * 5,
    to: index * 5 + 4,
    count: histogram.slice(index * 5, index * 5 + 5).reduce((sum, count) => sum + count, 0)
  }))
};
