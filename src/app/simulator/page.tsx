import { ComingSoon } from "@/components/ComingSoon";
import { CandidateOutcomes } from "@/components/simulator/CandidateOutcomes";
import { loadLatest } from "@/lib/simulator-store";
import styles from "../portfolio.module.css";

export const metadata = { title: "Decision Simulator" };

export const dynamic = "force-dynamic";

export default async function SimulatorPage() {
  const latest = await loadLatest();

  if (!latest) {
    return (
      <ComingSoon
        lane={3}
        title="Decision Simulator"
        description="A service that simulates investment games and recommends the stake that is best for the typical investor. Built after Lane 3."
      />
    );
  }

  const { problem, answer, candidates } = latest;
  const stakePct = Math.round(Number(answer.recommendedFraction) * 100);
  const lossPct = Math.round(Number(answer.probLoss) * 100);
  const median = Math.round(Number(answer.medianFinalBalance));

  return (
    <main className={styles.page}>
      <p className={styles.kicker}>Live decision service</p>
      <h1 className={styles.headline}>
        Stake {stakePct}% each year: it leaves the typical investor best off
      </h1>
      <p className={styles.lede}>
        My simulator compares different stakes across thousands of possible investment paths and
        recommends the one with the highest median ending balance.
      </p>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>The latest game</h2>
        <p className={`${styles.prose} ${styles.muted}`}>{String(problem.scenario)}</p>
        <p className={`mt-2 text-sm ${styles.muted}`}>
          Heads: the staked part grows {Number(problem.upPct)}%. Tails: it shrinks{" "}
          {Number(problem.downPct)}%. {Number(problem.horizonYears)} years, starting from $
          {Number(problem.buyIn).toLocaleString("en-US")}.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>The recommendation</h2>
        <div className={styles.metrics}>
          <div className={styles.metricFeatured}>
            <span className={styles.metricLabel}>Recommended stake fraction</span>
            <span className={styles.metricValue}>
              <strong data-simulator="recommended-fraction">
                {Number(answer.recommendedFraction).toFixed(2)}
              </strong>
            </span>
            <span className={styles.metricHint}>{stakePct}% each year</span>
          </div>
          <div className={styles.metric}>
            <span className={styles.metricLabel}>Typical (median) final balance</span>
            <span className={styles.metricValue}>
              $
              <strong data-simulator="median-final">{median.toLocaleString("en-US")}</strong>
            </span>
          </div>
          <div className={styles.metric}>
            <span className={styles.metricLabel}>Probability of ending below the buy-in</span>
            <span className={styles.metricValue}>
              <strong data-simulator="prob-loss">{Number(answer.probLoss).toFixed(3)}</strong>
            </span>
            <span className={styles.metricHint}>about {lossPct}% of simulated investors</span>
          </div>
        </div>
        <p className={`${styles.prose} ${styles.muted}`}>{String(answer.reasoning)}</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>How every stake turned out</h2>
        <CandidateOutcomes
          candidates={candidates}
          buyIn={Number(problem.buyIn)}
          recommended={Number(answer.recommendedFraction)}
        />
        <p className={`${styles.prose} ${styles.muted}`}>
          A bigger stake increases the upside, but losses also leave less money available to recover
          and grow. Taking too much risk can lower the typical investor&apos;s ending balance, even
          when a few investors finish with very large gains.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>The model behind it</h2>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-simulator="dag"
          src="/images/dag.png"
          alt="DAG of the investment game: initial wealth and the stake fraction (a decision) feed wealth after each year, which also depends on that year's coin flip."
          className={styles.dagFrame}
        />
        <p className={`${styles.prose} ${styles.muted}`}>
          The stake fraction is the decision we control, each year&apos;s coin flip is random, and
          together they determine how the previous year&apos;s balance changes.
        </p>
      </section>
    </main>
  );
}
