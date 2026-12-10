import { ComingSoon } from "@/components/ComingSoon";
import { StratifiedComparison } from "@/components/causality/StratifiedComparison";
import { loadLatest } from "@/lib/causality-store";
import styles from "../portfolio.module.css";

export const metadata = { title: "Causality Audit" };

export const dynamic = "force-dynamic";

const STRUCTURE_NAMES: Record<string, string> = {
  fork: "a fork (a common cause)",
  pipe: "a pipe (a mediator)",
  collider: "a collider (a common effect)",
  direct: "a direct effect (the third variable is a bystander)",
};

/** Reader-facing labels only. Underlying ctx values stay unchanged. */
function friendlyLabel(raw: string): string {
  const spaced = raw
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (/[a-z][A-Z]/.test(raw) || /_/.test(raw)) {
    return spaced.toLowerCase();
  }
  return spaced;
}

function forReaders(text: string, rawLabels: string[]): string {
  let out = text.replace(/^Selfcheck sample:\s*/i, "");
  for (const raw of rawLabels) {
    out = out.replaceAll(raw, friendlyLabel(raw));
  }
  return out;
}

export default async function CausalityPage() {
  const latest = await loadLatest();

  if (!latest) {
    return (
      <ComingSoon
        lane={4}
        title="Causality Audit"
        description="A service that tells forks from pipes from colliders, and knows when to stratify. Built after Lane 4."
      />
    );
  }

  const { probe, answer, summary } = latest;
  const ctx = probe.context;
  const structure = String(answer.structure);
  const xRaw = String(ctx.xLabel);
  const yRaw = String(ctx.yLabel);
  const zRaw = String(ctx.zLabel);
  const xLabel = friendlyLabel(xRaw);
  const yLabel = friendlyLabel(yRaw);
  const zLabel = friendlyLabel(zRaw);
  const rawLabels = [xRaw, yRaw, zRaw];
  const narrative = forReaders(String(ctx.narrative), rawLabels);
  const reasoning = answer.reasoning ? forReaders(String(answer.reasoning), rawLabels) : null;
  const stratified = Number(answer.stratifiedEffect);

  return (
    <main className={styles.page}>
      <p className={styles.kicker}>Live causality audit</p>
      <h1 className={styles.headline}>
        {answer.causal
          ? `Changing ${xLabel} would change ${yLabel}`
          : `Changing ${xLabel} would not change ${yLabel}`}
      </h1>
      <p className={styles.lede}>
        This auditor looks at the data and the story behind it to figure out whether changing one
        thing would change the outcome and whether it helps to compare the data in groups.
      </p>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>The latest audit</h2>
        <p className={`${styles.prose} ${styles.muted}`}>{narrative}</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>The verdict</h2>
        <div className={styles.metrics}>
          <div className={styles.metricFeatured}>
            <span className={styles.metricLabel}>Verdict</span>
            <span className={styles.metricValue}>
              <strong data-causality="verdict">{answer.causal ? "causal" : "not causal"}</strong>
            </span>
          </div>
          <div className={styles.metric}>
            <span className={styles.metricLabel}>Structure</span>
            <span className={styles.metricValue}>
              <strong data-causality="structure">{structure}</strong>
            </span>
            <span className={styles.metricHint}>{STRUCTURE_NAMES[structure] ?? structure}</span>
          </div>
          <div className={styles.metric}>
            <span className={styles.metricLabel}>Stratified effect on {yLabel}</span>
            <span className={styles.metricValue}>
              <strong data-causality="stratified-effect">{stratified.toFixed(2)}</strong>
            </span>
          </div>
        </div>

        <div className={styles.card}>
          <p className={styles.prose}>
            Advice:{" "}
            <strong>
              {answer.advice === "stratify"
                ? `compare within each level of ${zLabel}`
                : `do not split the data by ${zLabel}`}
            </strong>
          </p>
          {reasoning ? (
            <p className={`mt-3 ${styles.prose} ${styles.muted}`}>{reasoning}</p>
          ) : null}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>The evidence</h2>
        <StratifiedComparison
          summary={summary}
          x0={String(ctx.x0)}
          x1={String(ctx.x1)}
          yLabel={yLabel}
        />
        <p className={`${styles.prose} ${styles.muted}`}>
          The top row shows the gap across all the data, and the rows below show the gap within each
          level of {zLabel}. Which gap we should use depends on what role {zLabel} plays, because
          splitting the data can help explain a gap or create one.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>The causal structure</h2>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-causality="dag"
          src={`/images/causality/${structure}.png`}
          alt={`DAG of ${STRUCTURE_NAMES[structure] ?? structure}: X is ${xLabel}, Z is ${zLabel}, Y is ${yLabel}.`}
          className={styles.dagFrame}
        />
        <p className={`${styles.prose} ${styles.muted}`}>
          {answer.causal
            ? `Changing ${xLabel} can change ${yLabel} because the arrows show a path from ${xLabel} to ${yLabel}, either directly or through ${zLabel}.`
            : `The gap between the ${xLabel} groups can show up because of ${zLabel}, even when there's no path from ${xLabel} to ${yLabel}.`}
        </p>
      </section>
    </main>
  );
}
