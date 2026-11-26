import { ComingSoon } from "@/components/ComingSoon";
import { HistoryChart } from "@/components/capstone/HistoryChart";
import { OutcomeChart } from "@/components/capstone/OutcomeChart";
import { Recipe } from "@/components/capstone/Recipe";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";

export const metadata = { title: "Capstone" };

export const dynamic = "force-dynamic";

export default async function CapstonePage() {
  const latest = await loadLatest();
  if (!latest) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A full advocacy report on a decision domain I choose (staffing, inventory, pricing, or channels). Built after Lane 5."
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

  const chosen = answer.outcomes[answer.action];
  const typical = Math.round(chosen.typical);
  const shortIn100 = Math.round(chosen.chanceShort * 100);
  const shop2AheadIn100 = Math.round(answer.chanceActionBeatsOther * 100);

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <section>
        <h2 className="text-2xl font-bold">What should I do?</h2>
        {/* === SENTENCE PLACEHOLDER: your recommendation to Patrick === */}
        <p data-capstone="recommendation" className="mt-3 max-w-prose">
        Work at Shop 2 every day next quarter. Both shops together would fix about 5,026 cars in a typical quarter and fall short of your 4,830-car target about 3 times in 100.
        </p>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm text-muted">
          <dt>Shop</dt>
          <dd>
            <span data-capstone="action" className="font-medium text-ink tabular-nums">
              {answer.action}
            </span>
          </dd>
          <dt>Typical cars fixed</dt>
          <dd>
            <span data-capstone="typical-result" className="font-medium text-ink tabular-nums">
              {typical.toLocaleString("en-US")}
            </span>
          </dd>
          <dt>Chance of falling short</dt>
          <dd>
            <span data-capstone="chance-short" className="font-medium text-ink tabular-nums">
              {shortIn100} in 100
            </span>
          </dd>
        </dl>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Why not the other option?</h2>
        <OutcomeChart probe={probe} results={results} />
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">How sure can I be?</h2>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm text-muted">
          {probe.candidates.map((c) => {
            const o = answer.outcomes[c.id];
            const low = Math.round(o.low);
            const high = Math.round(o.high);
            return (
              <div key={c.id} className="contents">
                <dt>{c.label} likely range</dt>
                <dd className="font-medium text-ink tabular-nums">
                  {low.toLocaleString("en-US")} – {high.toLocaleString("en-US")} cars
                </dd>
              </div>
            );
          })}
          <dt>Shop 2 comes out ahead</dt>
          <dd className="font-medium text-ink tabular-nums">{shop2AheadIn100} in 100 runs</dd>
        </dl>
        {/* === SENTENCE PLACEHOLDER: how sure Patrick can be === */}
        <p data-capstone="uncertainty" className="mt-4 max-w-prose">
        In about 9 out of 10 simulated quarters, the two shops together fix 4,692 to 5,405 cars if you work at Shop 1, or 4,853 to 5,199 if you work at Shop 2. Shop 2 comes out ahead in about 46 out of 100 simulated quarters. We only have 3 days of data from when you worked at Shop 1. Tracking more days with you there would help us see whether its results are steadier than they look now. If that brought Shop 1’s chance of falling short down to 10 in 100 or less, or if a lower target did the same, Shop 1 could become the better choice.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Where do these numbers come from?</h2>
        <HistoryChart probe={probe} />
        <h3 className="mt-8 text-lg font-semibold">The recipe</h3>
        <Recipe probe={probe} />
      </section>
    </main>
  );
}
