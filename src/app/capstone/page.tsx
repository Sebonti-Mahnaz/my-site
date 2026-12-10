import { ComingSoon } from "@/components/ComingSoon";
import { HistoryChart } from "@/components/capstone/HistoryChart";
import { OutcomeChart } from "@/components/capstone/OutcomeChart";
import { RangeCompare } from "@/components/capstone/RangeCompare";
import { Recipe } from "@/components/capstone/Recipe";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";
import styles from "./capstone.module.css";

export const metadata = { title: "Capstone · Staffing advice for Patrick" };

export const dynamic = "force-dynamic";

export default async function CapstonePage() {
  const latest = await loadLatest();
  if (!latest) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A staffing report for Patrick, built from the live decision service after Lane 5."
      />
    );
  }

  const { probe, answer } = latest;
  const results = simulateAll(probe);
  if (!results) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="Simulation is not ready yet. Finish simulateRun() first."
      />
    );
  }

  const chosen = probe.candidates.find((c) => c.id === answer.action) ?? probe.candidates[0];
  const other = probe.candidates.find((c) => c.id !== answer.action) ?? probe.candidates[1];
  const chosenOutcome = answer.outcomes[answer.action];
  const otherOutcome = answer.outcomes[other.id];
  const typical = Math.round(chosenOutcome.typical);
  const shortIn100 = Math.round(chosenOutcome.chanceShort * 100);
  const otherShortIn100 = Math.round(otherOutcome.chanceShort * 100);
  const maxChanceIn100 = Math.round(probe.limit.maxChance * 100);
  const atLeast = Math.round(probe.limit.atLeast);
  const aheadIn100 = Math.round(answer.chanceActionBeatsOther * 100);
  const chosenLow = Math.round(chosenOutcome.low);
  const chosenHigh = Math.round(chosenOutcome.high);
  const otherLow = Math.round(otherOutcome.low);
  const otherHigh = Math.round(otherOutcome.high);

  const thinNode = [...probe.dag.nodes]
    .filter((n) => typeof n.basedOn === "number")
    .sort((a, b) => (a.basedOn ?? 0) - (b.basedOn ?? 0))[0];
  const thinDays = thinNode?.basedOn ?? null;
  const thinShopLabel = thinNode?.id.includes("shop-1")
    ? "Shop 1"
    : thinNode?.id.includes("shop-2")
      ? "Shop 2"
      : null;

  const periodName = String(probe.scenario.params.periodName ?? "quarter");
  const periodPlural = periodName.endsWith("s") ? periodName : `${periodName}s`;

  return (
    <main className={styles.report}>
      <header className={styles.masthead}>
        <p className={styles.kicker}>Staffing decision · Capstone</p>
        <p className={styles.attribution}>Prepared for Patrick by Sebonti Mahnaz</p>
      </header>

      <section className={`${styles.section} ${styles.sectionFirst}`}>
        <span className={styles.sectionNum}>01 · Recommendation</span>
        <h1 className={styles.headline}>
          Patrick, spend your next {periodName} at {chosen.label}.
        </h1>

        <p data-capstone="recommendation" className={styles.lede}>
          In a typical {periodName}, both shops together would fix about{" "}
          {typical.toLocaleString("en-US")} cars. You would fall short of your{" "}
          {atLeast.toLocaleString("en-US")}-car target about {shortIn100} times in 100.
        </p>

        <div className={styles.metrics}>
          <div className={styles.metricFeatured}>
            <span className={styles.metricLabel}>Recommended work location</span>
            <span className={styles.metricValue}>{chosen.label}</span>
            <span data-capstone="action" className={styles.srOnly}>
              {answer.action}
            </span>
            <span className={styles.metricHint}>for the full {periodName}</span>
          </div>

          <div className={styles.metric}>
            <span className={styles.metricLabel}>Typical quarterly output</span>
            <span className={styles.metricValue}>
              <span data-capstone="typical-result">{typical.toLocaleString("en-US")}</span>
            </span>
            <span className={styles.metricHint}>cars across both shops</span>
          </div>

          <div className={styles.metric}>
            <span className={styles.metricLabel}>Chance of missing the target</span>
            <span className={styles.metricValue}>
              <span data-capstone="chance-short">{shortIn100} in 100</span>
            </span>
            <span className={styles.metricHint}>your limit is {maxChanceIn100} in 100</span>
          </div>

          <div className={styles.metric}>
            <span className={styles.metricLabel}>Your acceptable risk</span>
            <span className={styles.metricValue}>{maxChanceIn100} in 100</span>
            <span className={styles.metricHint}>
              at least {atLeast.toLocaleString("en-US")} cars next {periodName}
            </span>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <span className={styles.sectionNum}>02 · Comparison</span>
        <h2 className={styles.sectionTitle}>
          {chosen.label} keeps your risk within your limit.
        </h2>
        <p className={styles.prose}>
          {other.label} has a slightly higher typical total, but it would miss your{" "}
          {atLeast.toLocaleString("en-US")}-car target about {otherShortIn100} times in 100. That is
          above the {maxChanceIn100} in 100 you accept. {chosen.label} stays inside that limit.
        </p>
        <OutcomeChart probe={probe} answer={answer} results={results} />
      </section>

      <section className={styles.section}>
        <span className={styles.sectionNum}>03 · Outlook</span>
        <h2 className={styles.sectionTitle}>What you can expect next {periodName}.</h2>

        <div className={styles.card}>
          <p className={styles.figureTitle}>Likely output ranges for both options</p>
          <p className={styles.figureNote}>
            Each bar shows where most simulated {periodPlural} land. The tick marks the typical
            result. The dashed line is your {atLeast.toLocaleString("en-US")}-car target.
          </p>
          <RangeCompare probe={probe} answer={answer} />
        </div>

        <div data-capstone="uncertainty" className={styles.proseStack}>
          <p>
            In about 9 out of 10 simulated {periodPlural}, the two shops together fix{" "}
            {otherLow.toLocaleString("en-US")} to {otherHigh.toLocaleString("en-US")} cars if you
            work at {other.label}, or {chosenLow.toLocaleString("en-US")} to{" "}
            {chosenHigh.toLocaleString("en-US")} if you work at {chosen.label}.
          </p>
          <p>
            {chosen.label} comes out ahead in about {aheadIn100} out of 100 simulated {periodPlural}.
          </p>
          {thinDays !== null && thinShopLabel ? (
            <p>
              Only {thinDays} past day{thinDays === 1 ? "" : "s"} show you at {thinShopLabel} when
              estimating that shop&apos;s average with you there. More of those days would make the
              estimate clearer. If that brought {other.label}&apos;s chance of falling short down to{" "}
              {maxChanceIn100} in 100 or less, or if your target were lower, {other.label} could
              become the better choice.
            </p>
          ) : (
            <p>
              If new evidence brought {other.label}&apos;s chance of falling short down to{" "}
              {maxChanceIn100} in 100 or less, or if your target were lower, {other.label} could
              become the better choice.
            </p>
          )}
        </div>
      </section>

      <section className={styles.section}>
        <span className={styles.sectionNum}>04 · Evidence</span>
        <h2 className={styles.sectionTitle}>What your past performance shows.</h2>
        <HistoryChart probe={probe} />

        <h3 className={styles.subhead}>How your quarterly output was estimated.</h3>
        <Recipe probe={probe} />
      </section>

      <footer className={styles.footerMark}>
        <span>Staffing decision · Capstone report</span>
        <span>Prepared for Patrick by Sebonti Mahnaz</span>
      </footer>
    </main>
  );
}
