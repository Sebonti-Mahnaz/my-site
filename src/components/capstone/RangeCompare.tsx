import type { CapstoneAnswer, CapstoneProbe } from "@/lib/capstone-helpers";
import styles from "./charts.module.css";

/** Horizontal likely-range bars on one scale, with the target marked. */
export function RangeCompare({
  probe,
  answer,
}: {
  probe: CapstoneProbe;
  answer: CapstoneAnswer;
}) {
  const atLeast = probe.limit.atLeast;
  const lows = probe.candidates.map((c) => answer.outcomes[c.id].low);
  const highs = probe.candidates.map((c) => answer.outcomes[c.id].high);
  const min = Math.min(...lows, atLeast);
  const max = Math.max(...highs, atLeast);
  const pad = (max - min) * 0.05 || 1;
  const lo = min - pad;
  const hi = max + pad;
  const span = hi - lo || 1;

  const width = 700;
  const rowH = 56;
  const height = 52 + probe.candidates.length * rowH;
  const left = 84;
  const right = 24;
  const top = 32;
  const plotW = width - left - right;
  const xOf = (v: number) => left + ((v - lo) / span) * plotW;
  const targetX = xOf(atLeast);
  const targetLabelLeft = targetX > left + plotW * 0.62;

  return (
    <div className={styles.chartWrap}>
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={styles.chart}
      role="img"
      aria-label="Likely quarterly output ranges for both shops"
    >
      <text x={left} y={16} className="fill-muted text-[11px]">
        Likely range next quarter (about 9 in 10 simulated quarters)
      </text>

      <line
        x1={targetX}
        y1={top}
        x2={targetX}
        y2={height - 16}
        className="stroke-ink"
        strokeWidth={1.5}
        strokeDasharray="4 3"
      />
      <text
        x={targetLabelLeft ? targetX - 6 : targetX + 6}
        y={top + 2}
        textAnchor={targetLabelLeft ? "end" : "start"}
        className="fill-ink text-[11px]"
      >
        target {Math.round(atLeast).toLocaleString("en-US")}
      </text>

      {probe.candidates.map((c, i) => {
        const o = answer.outcomes[c.id];
        const y = top + 22 + i * rowH;
        const x1 = xOf(o.low);
        const x2 = xOf(o.high);
        const xt = xOf(o.typical);
        const recommended = c.id === answer.action;
        return (
          <g key={c.id}>
            <text x={left - 10} y={y + 5} textAnchor="end" className="fill-ink text-[12px] font-medium">
              {c.label}
            </text>
            <line x1={left} y1={y} x2={left + plotW} y2={y} className="stroke-line" strokeWidth={1} />
            <rect
              x={x1}
              y={y - 8}
              width={Math.max(x2 - x1, 2)}
              height={16}
              rx={4}
              className={recommended ? "fill-accent" : "fill-ink"}
              opacity={recommended ? 0.35 : 0.16}
            />
            <line
              x1={xt}
              y1={y - 11}
              x2={xt}
              y2={y + 11}
              className={recommended ? "stroke-accent" : "stroke-ink"}
              strokeWidth={2}
            />
            <text x={x1} y={y + 26} className="fill-muted text-[10px] tabular-nums">
              {Math.round(o.low).toLocaleString("en-US")}
            </text>
            <text x={x2} y={y + 26} textAnchor="end" className="fill-muted text-[10px] tabular-nums">
              {Math.round(o.high).toLocaleString("en-US")}
            </text>
          </g>
        );
      })}
    </svg>
    </div>
  );
}
