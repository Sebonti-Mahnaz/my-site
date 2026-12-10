import type { CapstoneProbe, Row } from "@/lib/capstone-helpers";
import styles from "./charts.module.css";

const WIDTH = 700;
const HEIGHT = 310;
const PAD = { top: 24, right: 20, bottom: 68, left: 48 };

type Group = {
  key: string;
  shop: number;
  patrick: boolean;
  values: number[];
};

function groupsFromHistory(history: Row[]): Group[] {
  const order: { shop: number; patrick: boolean }[] = [
    { shop: 1, patrick: true },
    { shop: 1, patrick: false },
    { shop: 2, patrick: true },
    { shop: 2, patrick: false },
  ];

  return order.map(({ shop, patrick }) => {
    const values = history
      .filter((row) => Number(row.shop) === shop && Number(row.patrick) === (patrick ? 1 : 0))
      .map((row) => Number(row.cars))
      .filter((n) => Number.isFinite(n));
    return {
      key: `${shop}-${patrick ? "with" : "without"}`,
      shop,
      patrick,
      values,
    };
  });
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/** One dot per past day, in four columns: shop × whether you were there. */
export function HistoryChart({ probe }: { probe: CapstoneProbe }) {
  const groups = groupsFromHistory(probe.history);
  const all = groups.flatMap((g) => g.values);
  const yMin = Math.min(...all, 0);
  const yMax = Math.max(...all, 1);
  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const colW = plotW / groups.length;
  const yOf = (v: number) => PAD.top + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;

  const withYou = groups.filter((g) => g.patrick);
  const sparse = withYou.reduce(
    (best, g) => (g.values.length < best.values.length ? g : best),
    withYou[0]
  );
  const densest = withYou.reduce(
    (best, g) => (g.values.length > best.values.length ? g : best),
    withYou[0]
  );

  return (
    <figure
      data-capstone="all-data-chart"
      data-points={probe.history.length}
      className={styles.card}
    >
      <figcaption>
        <p className={styles.title}>
          {sparse && densest
            ? `Only ${sparse.values.length} past day${sparse.values.length === 1 ? "" : "s"} show you at Shop ${sparse.shop}. ${densest.values.length} days show you at Shop ${densest.shop}.`
            : "Every past day of cars fixed at your shops"}
        </p>
        <p className={styles.note}>
          Each dot is one day at one shop. Green dots are days you were there. Darker dots are days
          you were not.
        </p>
      </figcaption>

      <div className={styles.chartWrap}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className={styles.chart}
        role="img"
        aria-label="Every past day of cars fixed, by shop and whether you were there"
      >
        {[yMin, (yMin + yMax) / 2, yMax].map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              y1={yOf(v)}
              x2={PAD.left + plotW}
              y2={yOf(v)}
              className="stroke-line"
              strokeWidth={1}
              opacity={0.55}
            />
            <text
              x={PAD.left - 8}
              y={yOf(v) + 4}
              textAnchor="end"
              className="fill-muted text-[11px] tabular-nums"
            >
              {Math.round(v)}
            </text>
          </g>
        ))}

        {groups.map((g, gi) => {
          const cx = PAD.left + colW * (gi + 0.5);
          const avg = mean(g.values);
          return (
            <g key={g.key}>
              {avg !== null ? (
                <line
                  x1={cx - colW * 0.3}
                  y1={yOf(avg)}
                  x2={cx + colW * 0.3}
                  y2={yOf(avg)}
                  className={g.patrick ? "stroke-accent" : "stroke-ink"}
                  strokeWidth={1.25}
                  opacity={0.5}
                />
              ) : null}
              {g.values.map((cars, i) => {
                const jitter = ((i % 7) - 3) * 3;
                return (
                  <circle
                    key={`${g.key}-${i}`}
                    cx={cx + jitter}
                    cy={yOf(cars)}
                    r={3.4}
                    className={g.patrick ? "fill-accent" : "fill-ink"}
                    opacity={g.patrick ? 0.88 : 0.4}
                  />
                );
              })}
              <text x={cx} y={HEIGHT - 36} textAnchor="middle" className="fill-ink text-[11px] font-medium">
                {`Shop ${g.shop}`}
              </text>
              <text x={cx} y={HEIGHT - 20} textAnchor="middle" className="fill-muted text-[10px]">
                {g.patrick ? "you there" : "without you"}
              </text>
              <text x={cx} y={HEIGHT - 6} textAnchor="middle" className="fill-muted text-[10px] tabular-nums">
                {g.values.length} day{g.values.length === 1 ? "" : "s"}
              </text>
            </g>
          );
        })}

        <text
          x={12}
          y={PAD.top + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 12 ${PAD.top + plotH / 2})`}
          className="fill-muted text-[11px]"
        >
          cars fixed that day
        </text>
      </svg>
      </div>

      <p className={styles.caption}>
        On average, both shops fix more cars on days you are there. Shop 1 has far fewer of those
        days on record, so its quarterly outlook is wider than Shop 2&apos;s.
      </p>
    </figure>
  );
}
