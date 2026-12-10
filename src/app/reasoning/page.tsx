/**
 * Challenge 2 page: bound to live answers via data-reasoning attributes.
 */

import { ComingSoon } from "@/components/ComingSoon";
import { loadLatest } from "@/lib/reasoning-store";
import { TwoWayTable } from "@/components/reasoning/TwoWayTable";
import { BernoulliFourViews } from "@/components/reasoning/BernoulliFourViews";
import styles from "../portfolio.module.css";

export const metadata = { title: "Reasoning & Uncertainty Service" };

export const dynamic = "force-dynamic";

export default async function ReasoningPage() {
  const { syllogism, plausibility, bernoulli } = await loadLatest();

  if (!syllogism && !plausibility && !bernoulli) {
    return (
      <ComingSoon
        lane={2}
        title="Reasoning & Uncertainty"
        description="A service that audits syllogisms, updates beliefs on base rates, and reads Bernoulli businesses. Built after Lane 2."
      />
    );
  }

  const posterior = plausibility ? Number(plausibility.answer.posterior) : null;
  const expected = bernoulli ? Number(bernoulli.answer.expectedValue) : null;

  return (
    <main className={styles.page}>
      <p className={styles.kicker}>Live decision service</p>
      <h1 className={styles.headline}>My Reasoning &amp; Uncertainty Service</h1>
      <p className={styles.lede}>
        I built this service to check logical arguments, calculate probabilities, and show how
        different outcomes are reached using my API.
      </p>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Latest syllogism audit</h2>
        {syllogism ? (
          <div className={styles.card}>
            <p className={`${styles.prose} ${styles.muted}`}>
              Rule: if {String(syllogism.problem.rule?.if)}, then{" "}
              {String(syllogism.problem.rule?.then)}.
            </p>
            <p className={`mt-2 ${styles.prose} ${styles.muted}`}>
              {String(syllogism.problem.observation?.statement)}{" "}
              {String(syllogism.problem.conclusion?.statement)}
            </p>

            <div className={styles.metrics} style={{ gridTemplateColumns: "1fr" }}>
              <div className={styles.metricFeatured}>
                <span className={styles.metricLabel}>Verdict</span>
                <span className={styles.metricValue}>
                  <strong data-reasoning="verdict">{String(syllogism.answer.verdict)}</strong>
                </span>
                {typeof syllogism.answer.fallacy === "string" ? (
                  <span className={styles.metricHint}>{syllogism.answer.fallacy}</span>
                ) : null}
              </div>
            </div>

            <p className={`mt-4 ${styles.prose} ${styles.muted}`}>
              Here, I&apos;m checking if the conclusion actually follows from the information given.
              Just because something sounds right doesn&apos;t mean the logic is correct. The
              structure of the argument is what matters.
            </p>
          </div>
        ) : (
          <p className={`${styles.prose} ${styles.muted}`}>No syllogism probe yet.</p>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Latest plausibility update</h2>
        {plausibility ? (
          <div className={styles.card}>
            <p className={`${styles.prose} ${styles.muted}`}>
              {String(plausibility.problem.scenario)}
            </p>
            <TwoWayTable
              baseRate={Number(plausibility.problem.baseRate)}
              hitRate={Number(plausibility.problem.hitRate)}
              falseAlarmRate={Number(plausibility.problem.falseAlarmRate)}
            />

            <div className={styles.metrics} style={{ gridTemplateColumns: "1fr" }}>
              <div className={styles.metricFeatured}>
                <span className={styles.metricLabel}>Posterior</span>
                <span className={styles.metricValue}>
                  <strong data-reasoning="posterior">
                    {posterior !== null ? posterior.toFixed(3) : ""}
                  </strong>
                </span>
                <span className={styles.metricHint}>
                  {posterior !== null ? `${Math.round(posterior * 1000) / 10}% chance` : ""}
                </span>
              </div>
            </div>

            <p className={`mt-4 ${styles.prose} ${styles.muted}`}>
              This shows how likely a flagged case is to be real after considering the original
              probability and possible false alarms.
            </p>
          </div>
        ) : (
          <p className={`${styles.prose} ${styles.muted}`}>No plausibility probe yet.</p>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Latest Bernoulli read: four views</h2>
        {bernoulli ? (
          <div className={styles.card}>
            <p className={`${styles.prose} ${styles.muted}`}>
              {String(bernoulli.problem.scenario)}
            </p>
            <BernoulliFourViews
              theta={Number(bernoulli.problem.theta)}
              onSuccess={Number(bernoulli.problem.payoffs?.onSuccess)}
              onFailure={Number(bernoulli.problem.payoffs?.onFailure)}
            />

            <div
              className={styles.metrics}
              style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}
            >
              <div className={styles.metricFeatured}>
                <span className={styles.metricLabel}>Expected payoff</span>
                <span className={styles.metricValue}>
                  {expected !== null
                    ? expected < 0
                      ? `-$${Math.abs(expected).toFixed(2)}`
                      : `$${expected.toFixed(2)}`
                    : ""}
                </span>
                <span className={styles.srOnly}>
                  <strong data-reasoning="expected-value">
                    {expected !== null ? expected.toFixed(2) : ""}
                  </strong>
                </span>
              </div>
              <div className={styles.metric}>
                <span className={styles.metricLabel}>
                  P(X = {String(bernoulli.problem.probabilityOf)})
                </span>
                <span className={styles.metricValue}>
                  {Number(bernoulli.answer.probabilityStatement).toFixed(2)}
                </span>
              </div>
            </div>

            <p className={`mt-4 ${styles.prose} ${styles.muted}`}>
              The expected payoff shows what we might gain or lose on average over many attempts, but
              it doesn&apos;t guarantee the same result every time.
            </p>
          </div>
        ) : (
          <p className={`${styles.prose} ${styles.muted}`}>No Bernoulli probe yet.</p>
        )}
      </section>
    </main>
  );
}
