import type { CapstoneProbe } from "@/lib/capstone-helpers";

const BIN_COUNT = 40;
const WIDTH = 640;
const HEIGHT = 150;
const PAD = { top: 28, right: 16, bottom: 28, left: 16 };

function binCounts(values: number[], min: number, max: number, bins: number): number[] {
  const counts = Array.from({ length: bins }, () => 0);
  const span = max - min || 1;
  for (const v of values) {
    let i = Math.floor(((v - min) / span) * bins);
    if (i < 0) i = 0;
    if (i >= bins) i = bins - 1;
    counts[i] += 1;
  }
  return counts;
}

function Histogram({
  label,
  counts,
  maxCount,
  min,
  max,
  atLeast,
  unitLabel,
}: {
  label: string;
  counts: number[];
  maxCount: number;
  min: number;
  max: number;
  atLeast: number;
  unitLabel: string;
}) {
  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const span = max - min || 1;
  const barW = plotW / counts.length;
  const xOf = (v: number) => PAD.left + ((v - min) / span) * plotW;
  const targetX = xOf(atLeast);
  const targetText = `${Math.round(atLeast).toLocaleString("en-US")} ${unitLabel}`;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="w-full"
      role="img"
      aria-label={`${label}: 10,000 simulated results`}
    >
      <text x={PAD.left} y={16} className="fill-ink text-[13px] font-semibold">
        {label}
      </text>

      {counts.map((count, i) => {
        const h = maxCount > 0 ? (count / maxCount) * plotH : 0;
        const x = PAD.left + i * barW;
        const y = PAD.top + plotH - h;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={Math.max(barW - 0.5, 0.5)}
            height={h}
            className="fill-accent"
            opacity={0.75}
          />
        );
      })}

      <line
        x1={PAD.left}
        y1={PAD.top + plotH}
        x2={PAD.left + plotW}
        y2={PAD.top + plotH}
        className="stroke-line"
        strokeWidth={1}
      />

      <line
        x1={targetX}
        y1={PAD.top}
        x2={targetX}
        y2={PAD.top + plotH}
        className="stroke-ink"
        strokeWidth={1.5}
        strokeDasharray="4 3"
      />
      <text
        x={Math.min(targetX + 6, WIDTH - PAD.right - 4)}
        y={PAD.top + 12}
        className="fill-ink text-[11px]"
      >
        {targetText}
      </text>

      <text x={PAD.left} y={HEIGHT - 6} className="fill-muted text-[11px] tabular-nums">
        {Math.round(min).toLocaleString("en-US")}
      </text>
      <text
        x={PAD.left + plotW}
        y={HEIGHT - 6}
        textAnchor="end"
        className="fill-muted text-[11px] tabular-nums"
      >
        {Math.round(max).toLocaleString("en-US")}
      </text>
    </svg>
  );
}

/** Two stacked histograms of each option's 10,000 results, same horizontal scale. */
export function OutcomeChart({
  probe,
  results,
}: {
  probe: CapstoneProbe;
  results: Record<string, number[]>;
}) {
  const atLeast = probe.limit.atLeast;
  const unitRaw = String(probe.scenario.params.unit ?? "cars");
  const unitLabel = unitRaw.toLowerCase().includes("car") ? "cars" : unitRaw;

  const all = probe.candidates.flatMap((c) => results[c.id] ?? []);
  const dataMin = Math.min(...all, atLeast);
  const dataMax = Math.max(...all, atLeast);
  const pad = (dataMax - dataMin) * 0.03 || 1;
  const min = dataMin - pad;
  const max = dataMax + pad;

  const series = probe.candidates.map((c) => ({
    id: c.id,
    label: c.label,
    counts: binCounts(results[c.id] ?? [], min, max, BIN_COUNT),
  }));
  const maxCount = Math.max(1, ...series.flatMap((s) => s.counts));

  return (
    <figure data-capstone="outcome-chart" className="mt-4 rounded-lg border border-line bg-surface p-4">
      <div className="space-y-2">
        {series.map((s) => (
          <Histogram
            key={s.id}
            label={s.label}
            counts={s.counts}
            maxCount={maxCount}
            min={min}
            max={max}
            atLeast={atLeast}
            unitLabel={unitLabel}
          />
        ))}
      </div>

      {/* === SENTENCE PLACEHOLDER: explain what these two charts show === */}
      <figcaption className="mt-3 max-w-prose text-sm text-muted">
        If you work at Shop 1, the two shops would fix about 23 more cars in a
        typical quarter than if you work at Shop 2. But you'd miss your
        4,830-car target about 16 times in 100, more than the 10 in 100 you're
        willing to accept. At Shop 2, you'd miss it about 3 times in 100.
      </figcaption>
    </figure>
  );
}
