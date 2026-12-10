import type { CapstoneAnswer, CapstoneProbe } from "@/lib/capstone-helpers";
import styles from "./charts.module.css";

const BIN_COUNT = 40;
const WIDTH = 680;
const HEIGHT = 210;
const PAD = { top: 34, right: 16, bottom: 52, left: 16 };

function binSeries(
  values: number[],
  min: number,
  max: number,
  bins: number
): { count: number; mid: number }[] {
  const span = max - min || 1;
  const width = span / bins;
  const counts = Array.from({ length: bins }, () => 0);
  for (const v of values) {
    let i = Math.floor(((v - min) / span) * bins);
    if (i < 0) i = 0;
    if (i >= bins) i = bins - 1;
    counts[i] += 1;
  }
  return counts.map((count, i) => ({
    count,
    mid: min + (i + 0.5) * width,
  }));
}

function RiskCompare({
  probe,
  answer,
}: {
  probe: CapstoneProbe;
  answer: CapstoneAnswer;
}) {
  const maxChance = probe.limit.maxChance;
  const width = 640;
  const height = 132;
  const left = 92;
  const right = 20;
  const bottom = 28;
  const plotW = width - left - right;
  const scaleMax =
    Math.max(maxChance, ...probe.candidates.map((c) => answer.outcomes[c.id].chanceShort)) * 1.25;
  const xOf = (v: number) => left + (v / (scaleMax || 1)) * plotW;
  const limitIn100 = Math.round(maxChance * 100);
  const limitX = xOf(maxChance);
  const maxTick = Math.ceil(scaleMax * 100);
  const tickStep = maxTick <= 12 ? 2 : maxTick <= 20 ? 5 : 5;
  const ticks: number[] = [];
  for (let t = 0; t <= maxTick; t += tickStep) ticks.push(t);

  return (
    <div className={styles.chartWrap}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={styles.chart}
        role="img"
        aria-label="Chance of falling short versus your limit"
      >
        <text x={left} y={14} className="fill-muted text-[11px]">
          Chance of falling short (quarters in 100)
        </text>
        <line
          x1={limitX}
          y1={22}
          x2={limitX}
          y2={height - bottom}
          className="stroke-ink"
          strokeWidth={1.25}
          strokeDasharray="3 3"
        />
        <text x={Math.min(limitX + 5, width - right - 92)} y={34} className="fill-ink text-[10px]">
          your limit: {limitIn100} in 100
        </text>
        {probe.candidates.map((c, i) => {
          const short = answer.outcomes[c.id].chanceShort;
          const y = 52 + i * 26;
          const within = short <= maxChance;
          const cx = xOf(short);
          const flip = cx > width - right - 70;
          return (
            <g key={c.id}>
              <text x={left - 8} y={y + 4} textAnchor="end" className="fill-ink text-[12px]">
                {c.label}
              </text>
              <line x1={left} y1={y} x2={left + plotW} y2={y} className="stroke-line" strokeWidth={1} />
              <circle
                cx={cx}
                cy={y}
                r={6}
                className={within ? "fill-accent" : "fill-ink"}
                opacity={within ? 0.95 : 0.45}
              />
              <text
                x={flip ? cx - 9 : cx + 9}
                y={y + 4}
                textAnchor={flip ? "end" : "start"}
                className="fill-ink text-[11px] tabular-nums"
              >
                {Math.round(short * 100)} in 100
              </text>
            </g>
          );
        })}
        <line
          x1={left}
          y1={height - bottom}
          x2={left + plotW}
          y2={height - bottom}
          className="stroke-line"
          strokeWidth={1}
        />
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={xOf(t / 100)}
              y1={height - bottom}
              x2={xOf(t / 100)}
              y2={height - bottom + 4}
              className="stroke-muted"
              strokeWidth={1}
            />
            <text
              x={xOf(t / 100)}
              y={height - 8}
              textAnchor="middle"
              className="fill-muted text-[10px] tabular-nums"
            >
              {t}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function Histogram({
  label,
  bins,
  maxCount,
  min,
  max,
  atLeast,
  typical,
}: {
  label: string;
  bins: { count: number; mid: number }[];
  maxCount: number;
  min: number;
  max: number;
  atLeast: number;
  typical: number;
}) {
  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const span = max - min || 1;
  const barW = plotW / bins.length;
  const xOf = (v: number) => PAD.left + ((v - min) / span) * plotW;
  const targetX = xOf(atLeast);
  const typicalX = xOf(typical);
  const axisY = PAD.top + plotH;

  return (
    <div>
      <p className="mb-1 text-[0.95rem] font-semibold text-ink">{label}</p>
      <div className={styles.chartWrap}>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className={styles.chart}
          role="img"
          aria-label={`${label}: 10,000 simulated quarters`}
        >
          {bins.map((bin, i) => {
            const h = maxCount > 0 ? (bin.count / maxCount) * plotH : 0;
            const x = PAD.left + i * barW;
            const y = PAD.top + plotH - h;
            const below = bin.mid < atLeast;
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width={Math.max(barW - 0.5, 0.5)}
                height={h}
            className={below ? "fill-ink" : "fill-accent"}
            opacity={below ? 0.28 : 0.82}
              />
            );
          })}

          <line
            x1={PAD.left}
            y1={axisY}
            x2={PAD.left + plotW}
            y2={axisY}
            className="stroke-line"
            strokeWidth={1}
          />

          {/* Target line + label below the plot */}
          <line
            x1={targetX}
            y1={PAD.top}
            x2={targetX}
            y2={axisY}
            className="stroke-ink"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
          <text
            x={Math.min(Math.max(targetX, PAD.left + 40), WIDTH - PAD.right - 40)}
            y={HEIGHT - 8}
            textAnchor="middle"
            className="fill-ink text-[11px]"
          >
            target {Math.round(atLeast).toLocaleString("en-US")}
          </text>

          {/* Typical line + label above the plot */}
          <line
            x1={typicalX}
            y1={PAD.top}
            x2={typicalX}
            y2={axisY}
            className="stroke-accent"
            strokeWidth={1.4}
          />
          <text
            x={Math.min(Math.max(typicalX, PAD.left + 40), WIDTH - PAD.right - 40)}
            y={PAD.top - 8}
            textAnchor="middle"
            className="fill-accent text-[11px]"
          >
            typical {Math.round(typical).toLocaleString("en-US")}
          </text>

          <text x={PAD.left} y={HEIGHT - 24} className="fill-muted text-[11px] tabular-nums">
            {Math.round(min).toLocaleString("en-US")}
          </text>
          <text
            x={PAD.left + plotW}
            y={HEIGHT - 24}
            textAnchor="end"
            className="fill-muted text-[11px] tabular-nums"
          >
            {Math.round(max).toLocaleString("en-US")}
          </text>
        </svg>
      </div>
    </div>
  );
}

/** Two stacked histograms of each option's 10,000 results, same horizontal scale. */
export function OutcomeChart({
  probe,
  answer,
  results,
}: {
  probe: CapstoneProbe;
  answer: CapstoneAnswer;
  results: Record<string, number[]>;
}) {
  const atLeast = probe.limit.atLeast;
  const maxChanceIn100 = Math.round(probe.limit.maxChance * 100);

  const all = probe.candidates.flatMap((c) => results[c.id] ?? []);
  const dataMin = Math.min(...all, atLeast);
  const dataMax = Math.max(...all, atLeast);
  const pad = (dataMax - dataMin) * 0.04 || 1;
  const min = dataMin - pad;
  const max = dataMax + pad;

  const series = probe.candidates.map((c) => ({
    id: c.id,
    label: c.label,
    bins: binSeries(results[c.id] ?? [], min, max, BIN_COUNT),
    typical: answer.outcomes[c.id].typical,
  }));
  const maxCount = Math.max(1, ...series.flatMap((s) => s.bins.map((b) => b.count)));

  const byTypical = [...probe.candidates].sort(
    (a, b) => answer.outcomes[b.id].typical - answer.outcomes[a.id].typical
  );
  const higher = byTypical[0];
  const lower = byTypical[1] ?? byTypical[0];
  const extraCars = Math.round(answer.outcomes[higher.id].typical - answer.outcomes[lower.id].typical);
  const higherShort = Math.round(answer.outcomes[higher.id].chanceShort * 100);
  const chosen = probe.candidates.find((c) => c.id === answer.action) ?? probe.candidates[0];
  const chosenShort = Math.round(answer.outcomes[chosen.id].chanceShort * 100);

  return (
    <div className={styles.stack}>
      <div className={styles.card}>
        <p className={styles.title}>{chosen.label} stays within your acceptable risk limit.</p>
        <RiskCompare probe={probe} answer={answer} />
      </div>

      <figure data-capstone="outcome-chart" className={styles.card}>
        <figcaption>
          <p className={styles.title}>
            {extraCars > 0
              ? `${higher.label} fixes slightly more cars but carries a higher risk`
              : `Both shops land near the same typical quarterly total`}
          </p>
          <p className={styles.note}>
            Each chart shows 10,000 possible quarters. Gray bars fall short of your{" "}
            {Math.round(atLeast).toLocaleString("en-US")}-car target. Green bars meet or beat it.
          </p>
        </figcaption>

        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={styles.swatchDark} aria-hidden="true" />
            gray: below target
          </span>
          <span className={styles.legendItem}>
            <span className={styles.swatchAccent} aria-hidden="true" />
            green: at or above target
          </span>
        </div>

        <div className={styles.stack}>
          {series.map((s) => (
            <Histogram
              key={s.id}
              label={s.label}
              bins={s.bins}
              maxCount={maxCount}
              min={min}
              max={max}
              atLeast={atLeast}
              typical={s.typical}
            />
          ))}
        </div>

        <p className={styles.caption}>
          {extraCars > 0 ? (
            <>
              At {higher.label}, you would miss your{" "}
              {Math.round(atLeast).toLocaleString("en-US")}-car target about {higherShort} times in
              100, above the {maxChanceIn100} in 100 you accept. At {chosen.label}, you would miss it
              about {chosenShort} times in 100. The extra {extraCars.toLocaleString("en-US")} cars are
              not worth that added risk.
            </>
          ) : (
            <>
              At {chosen.label}, you would miss your {Math.round(atLeast).toLocaleString("en-US")}-car
              target about {chosenShort} times in 100, inside the {maxChanceIn100} in 100 you accept.
            </>
          )}
        </p>
      </figure>
    </div>
  );
}
