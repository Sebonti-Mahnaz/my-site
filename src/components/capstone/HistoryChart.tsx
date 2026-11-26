import type { CapstoneProbe, Row } from "@/lib/capstone-helpers";

const WIDTH = 640;
const HEIGHT = 280;
const PAD = { top: 20, right: 20, bottom: 56, left: 44 };

type Group = {
  key: string;
  label: string;
  shop: number;
  patrick: boolean;
  values: number[];
};

function groupsFromHistory(history: Row[]): Group[] {
  const order: { shop: number; patrick: boolean; label: string }[] = [
    { shop: 1, patrick: true, label: "Shop 1 · Patrick there" },
    { shop: 1, patrick: false, label: "Shop 1 · without Patrick" },
    { shop: 2, patrick: true, label: "Shop 2 · Patrick there" },
    { shop: 2, patrick: false, label: "Shop 2 · without Patrick" },
  ];

  return order.map(({ shop, patrick, label }) => {
    const values = history
      .filter((row) => Number(row.shop) === shop && Number(row.patrick) === (patrick ? 1 : 0))
      .map((row) => Number(row.cars))
      .filter((n) => Number.isFinite(n));
    return {
      key: `${shop}-${patrick ? "with" : "without"}`,
      label,
      shop,
      patrick,
      values,
    };
  });
}

/** One dot per past day, in four columns: shop × whether Patrick was there. */
export function HistoryChart({ probe }: { probe: CapstoneProbe }) {
  const groups = groupsFromHistory(probe.history);
  const all = groups.flatMap((g) => g.values);
  const yMin = Math.min(...all, 0);
  const yMax = Math.max(...all, 1);
  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const colW = plotW / groups.length;
  const yOf = (v: number) => PAD.top + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;

  return (
    <figure
      data-capstone="all-data-chart"
      data-points={probe.history.length}
      className="mt-4 rounded-lg border border-line bg-surface p-4"
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full"
        role="img"
        aria-label="Every past day of cars fixed, by shop and whether Patrick was there"
      >
        {/* Y-axis ticks */}
        {[yMin, (yMin + yMax) / 2, yMax].map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              y1={yOf(v)}
              x2={PAD.left + plotW}
              y2={yOf(v)}
              className="stroke-line"
              strokeWidth={1}
              opacity={0.5}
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
          return (
            <g key={g.key}>
              {g.values.map((cars, i) => {
                // Light horizontal jitter so overlapping days stay visible.
                const jitter = ((i % 7) - 3) * 3.2;
                return (
                  <circle
                    key={`${g.key}-${i}`}
                    cx={cx + jitter}
                    cy={yOf(cars)}
                    r={3.5}
                    className={g.patrick ? "fill-accent" : "fill-ink"}
                    opacity={g.patrick ? 0.85 : 0.45}
                  />
                );
              })}
              <text
                x={cx}
                y={HEIGHT - 28}
                textAnchor="middle"
                className="fill-ink text-[11px] font-medium"
              >
                {`Shop ${g.shop}`}
              </text>
              <text
                x={cx}
                y={HEIGHT - 12}
                textAnchor="middle"
                className="fill-muted text-[10px]"
              >
                {g.patrick ? "Patrick there" : "without Patrick"}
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

      {/* === SENTENCE PLACEHOLDER: what the past days show === */}
      <figcaption className="mt-3 max-w-prose text-sm text-muted">
      Each dot shows how many cars one shop fixed on one day. We have 3 days of data from when you worked at Shop 1 and 26 days from when you worked at Shop 2.
      </figcaption>
    </figure>
  );
}
