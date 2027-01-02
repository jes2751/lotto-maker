import Link from "next/link";
import { randomSalesExperiment as experiment } from "@/lib/research/random-sales";

export function ExperimentCard() {
  return (
    <section aria-labelledby="curiosity-lab-heading" className="curiosity-experiment research-panel min-w-0">
      <p className="research-kicker">EXPERIMENT · 01</p>
      <h2 id="curiosity-lab-heading" className="text-xl font-semibold" style={{color:"var(--text-main)"}}>엉뚱한 로또 실험실</h2>
      <Link href={experiment.path} className="research-chart-card mt-3 block min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
        <p className="research-caption">가상 실험 · <time dateTime={experiment.publicationDate}>{experiment.publicationDate}</time></p>
        <h3 className="mt-2">{experiment.title}</h3>
        <p className="research-chart-caption">814만 조합에 가상 게임을 배정했더니, 단 한 번도 등장하지 않은 조합도 있었어요.</p>
        <span className="research-text-link mt-2">실험 결과 보기 →</span>
      </Link>
    </section>
  );
}
