import Link from "next/link";

import type { DashboardSummary } from "@/lib/lotto/stats";
import type { FrequencyStat } from "@/types/lotto";

const officialVsCrowd = [
  {
    href: "/stats",
    eyebrow: "공식 당첨 흐름",
    title: "과거 1등 데이터",
    body: "장기/최근 당첨 기록으로 실제로 반복된 번호와 패턴을 먼저 봅니다.",
    detail: "공식 당첨 기록 기준",
    points: ["실제로 나온 번호", "장기 + 최근 흐름", "번호별 출현 기록"]
  },
  {
    href: "/generated-stats",
    eyebrow: "사이트 생성 통계",
    title: "사이트 생성 기록",
    body: "공개 생성 기록에 어떤 번호가 포함되었는지 살펴봅니다. 실제 복권 구매 내역은 아닙니다.",
    detail: "실제 생성 기록 기준",
    points: ["번호별 포함 횟수", "생성 방식 분포", "생성 세트 수"]
  }
] as const;

export function HomeDataSources() {
  return (
    <section className="panel">
      <p className="eyebrow">두 가지 데이터 축</p>
      <h2 className="section-subtitle mt-4 text-white">공식 추첨 기록과 사이트 생성 기록을 따로 봅니다</h2>
      <div className="mt-5 grid gap-4 md:mt-6 lg:grid-cols-2">
        {officialVsCrowd.map((item) => (
          <Link key={item.title} href={item.href} className="interactive-card">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">{item.eyebrow}</p>
            <h3 className="mt-3 text-xl font-semibold text-white">{item.title}</h3>
            <p className="mt-3 text-sm leading-7 text-slate-300">{item.body}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {item.points.map((point, index) => (
                <span
                  key={point}
                  className={
                    index > 1
                      ? "hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-slate-300 md:inline-flex"
                      : "rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-slate-300"
                  }
                >
                  {point}
                </span>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="hidden text-xs uppercase tracking-[0.18em] text-slate-500 md:inline">
                {item.detail}
              </span>
              <span className="subtle-link text-white">바로 보기</span>
            </div>
          </Link>
        ))}

      </div>
    </section>
  );
}

export function HomeOfficialHistory({ summary, oddEvenLeader, allHotNumbers, recentHotNumbers }: {
  summary: DashboardSummary;
  oddEvenLeader: string;
  allHotNumbers: FrequencyStat[];
  recentHotNumbers: FrequencyStat[];
}) {
  return (
    <section className="panel">
      <p className="eyebrow">과거 1등 데이터</p>
      <h2 className="section-subtitle mt-4 text-white">전체 회차의 공식 당첨 기록</h2>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <Link href="/stats#sum-pattern" className="kpi-cell transition hover:border-white/20">
          <p className="text-sm text-slate-400">평균 합계</p>
          <p className="mt-3 text-4xl font-semibold text-white">{summary.averageSum}</p>
        </Link>
        <Link href="/stats#recent-10-draw-analysis" className="kpi-cell transition hover:border-white/20">
          <p className="text-sm text-slate-400">연속번호 비율</p>
          <p className="mt-3 text-4xl font-semibold text-white">{summary.consecutiveSummary.percentage}%</p>
        </Link>
        <Link href="/stats#odd-even-pattern" className="kpi-cell transition hover:border-white/20">
          <p className="text-sm text-slate-400">대표 홀짝 비율</p>
          <p className="mt-3 text-4xl font-semibold text-white">{oddEvenLeader}</p>
        </Link>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <article className="soft-card">
          <p className="section-subtitle text-white">전체 회차 최다 출현 번호</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {allHotNumbers.map((item) => (
              <Link
                key={`all-hot-${item.number}`}
                href={`/stats/numbers/${item.number}`}
                className="chip-link"
              >
                <span className="font-semibold text-white">{item.number}</span>
                <span className="text-slate-400">{item.frequency}회</span>
              </Link>
            ))}
          </div>
        </article>

        <article className="soft-card">
          <p className="section-subtitle text-white">최근 10회 최다 출현 번호</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {recentHotNumbers.map((item) => (
              <Link
                key={`recent-hot-${item.number}`}
                href={`/stats/numbers/${item.number}`}
                className="chip-link"
              >
                <span className="font-semibold text-white">{item.number}</span>
                <span className="text-slate-400">{item.frequency}회</span>
              </Link>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

export function HomeGuidesAndServices() {
  return (
    <section className="panel">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="eyebrow">가이드</p>
          <h2 className="section-subtitle mt-4 text-white">로또 확률과 통계 가이드</h2>
          <p className="mt-3 text-sm leading-7 text-slate-400">
            로또의 수학적 확률부터 세금 계산, 그리고 1등 당첨 시 행동 요령까지 모든 것을 알려드립니다.
          </p>
          <div className="mt-5 grid gap-3">
            {[
              {
                href: "/guides/what-to-do-when-winning-lotto",
                label: "1등 당첨 시 가장 먼저 해야 할 일",
                desc: "농협 본점 방문 시 준비물, 당첨금 수령 절차 및 비밀 유지 요령"
              },
              {
                href: "/guides/lotto-probability-truth",
                label: "1등 확률 814만 분의 1과 기댓값",
                desc: "단순한 운을 넘어 수학적 확률로 파헤치는 로또 당첨의 차가운 현실"
              },
              {
                href: "/guides/lotto-tax-and-claim-guide",
                label: "당첨금 세금 및 실수령액 계산법",
                desc: "소득세법 기준에 따른 3억 초과 고액 당첨금의 구간별 세율과 실제 수령 금액"
              },
              {
                href: "/guides/recent-hot-and-cold-numbers",
                label: "핫 넘버와 콜드 넘버 통계의 진실",
                desc: "과거 출현 빈도와 다음 추첨 확률의 차이"
              },
              {
                href: "/guides/lotto-number-generator-vs-random",
                label: "번호 생성 방식과 확률",
                desc: "생성 방식이 달라도 한 조합의 당첨 확률은 동일합니다."
              }
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col gap-1.5 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition hover:border-white/10 hover:bg-white/[0.04]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-white">{item.label}</span>
                  <span className="text-xs text-teal">읽기 &rarr;</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </Link>
            ))}
          </div>
          <div className="mt-5">
            <Link href="/guides" className="text-sm font-semibold tracking-wide text-teal hover:text-white transition-colors">
              모든 로또 가이드 보기 &rarr;
            </Link>
          </div>
        </div>

        <div>
          <p className="eyebrow">서비스 안내</p>
          <h2 className="section-subtitle mt-4 text-white">자주 묻는 질문과 데이터 안내</h2>
          <p className="mt-3 text-sm leading-7 text-slate-400">
            데이터 기준, 갱신 주기 및 사이트 이용 정보를 확인할 수 있습니다.
          </p>
          <div className="mt-5 grid gap-3">
            {[
              { href: "/privacy", label: "개인정보처리방침" },
              { href: "/about", label: "서비스 소개" },
              { href: "/faq", label: "자주 묻는 질문" }
            ].map((item) => (
              <Link key={item.href} href={item.href} className="link-list-item">
                <span>{item.label}</span>
                <span className="text-slate-500">이동</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
