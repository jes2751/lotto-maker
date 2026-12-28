import Link from "next/link";

export function HomeDataSources({ nextRound, totalGenerated, computedAt }: {
  nextRound: number | null;
  totalGenerated: number | null;
  computedAt: string | null;
}) {
  return (
    <section className="research-panel">
      <div className="research-heading">
        <div>
          <p className="research-kicker">03 · 데이터 기준</p>
          <h2>두 가지 자료의 차이</h2>
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <article className="research-subpanel">
          <p className="research-caption">공식 결과</p>
          <h3>공식 추첨 기록</h3>
          <p>동행복권 공식 추첨 기록을 바탕으로 회차별 집계 지표를 계산합니다.</p>
          <Link href="/stats" className="research-text-link mt-2">공식 통계 →</Link>
        </article>
        <article className="research-subpanel">
          <p className="research-caption">사이트 내부 집계</p>
          <h3>사이트 생성 기록</h3>
          <p>기존에 저장된 집계입니다. 신규 이용자 기록 수집 및 갱신은 중단되었습니다. 고유 이용자 수나 실제 복권 구매 내역은 아닙니다.</p>
          {totalGenerated !== null ? (
            <p className="text-sm text-slate-300">
              {nextRound !== null ? `${nextRound}회 대상 · ` : ""}{totalGenerated.toLocaleString("ko-KR")}세트
            </p>
          ) : (
            <p className="research-caption">현재 표시할 생성 통계가 없습니다.</p>
          )}
          {computedAt && <p className="research-caption">집계 시각: {new Date(computedAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })} (한국시간)</p>}
          <Link href="/generated-stats" className="research-text-link mt-2">집계 상세 →</Link>
        </article>
      </div>
    </section>
  );
}

const guides = [
  { href: "/guides/lotto-probability-truth", label: "1등 확률과 기댓값", desc: "조합의 확률과 기대값의 수학적 의미" },
  { href: "/guides/recent-hot-and-cold-numbers", label: "과거 출현 빈도의 의미", desc: "과거의 빈도와 다음 추첨 확률의 차이" },
  { href: "/guides/lotto-number-generator-vs-random", label: "번호 생성 방식과 확률", desc: "생성 방식과 무관한 각 조합의 확률" },
  { href: "/guides/lotto-tax-and-claim-guide", label: "당첨금 세금 및 실수령액", desc: "당첨금 과세와 수령 절차의 기본 개념" },
  { href: "/guides/what-to-do-when-winning-lotto", label: "당첨금 수령 안내", desc: "수령 절차와 준비물에 관한 정보" }
];

export function HomeGuidesAndServices() {
  return (
    <section className="research-panel">
      <div className="research-heading">
        <div>
          <p className="research-kicker">04 · 참고 자료</p>
          <h2>확률과 통계 가이드</h2>
        </div>
        <Link href="/guides" className="research-text-link">전체 가이드 →</Link>
      </div>
      <div className="research-guide-list mt-3">
        {guides.map((item) => (
          <Link key={item.href} href={item.href} className="research-guide">
            <div className="min-w-0">
              <h3>{item.label}</h3>
              <p>{item.desc}</p>
            </div>
            <span aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
      <div className="research-services mt-4">
        <h3>서비스 안내</h3>
        <nav aria-label="서비스 안내" className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
          <Link href="/privacy">개인정보처리방침</Link>
          <Link href="/about">서비스 소개</Link>
          <Link href="/faq">자주 묻는 질문</Link>
        </nav>
      </div>
    </section>
  );
}
