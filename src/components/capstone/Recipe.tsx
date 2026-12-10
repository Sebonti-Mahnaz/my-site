import type { CapstoneProbe } from "@/lib/capstone-helpers";
import styles from "./charts.module.css";

const WIDTH = 760;
const HEIGHT = 400;
const BOX_W = 140;
const BOX_H = 56;
const LEFT = 118;
const RIGHT = 20;

/** Column order so arrows into the two quarter totals never cross. */
const COL_IDS = [
  "avg-shop-1-with",
  "avg-shop-2-without",
  "avg-shop-1-without",
  "avg-shop-2-with",
] as const;

const MIDDLE_IDS = [
  "cars-shop-1-with",
  "cars-shop-2-without",
  "cars-shop-1-without",
  "cars-shop-2-with",
] as const;

const SHORT: Record<string, string[]> = {
  "avg-shop-1-with": ["Shop 1 average", "with you"],
  "avg-shop-2-without": ["Shop 2 average", "without you"],
  "avg-shop-1-without": ["Shop 1 average", "without you"],
  "avg-shop-2-with": ["Shop 2 average", "with you"],
  "cars-shop-1-with": ["Shop 1", "with you"],
  "cars-shop-2-without": ["Shop 2", "without you"],
  "cars-shop-1-without": ["Shop 1", "without you"],
  "cars-shop-2-with": ["Shop 2", "with you"],
  "total-shop-1": ["Shop 1 option", "quarter total"],
  "total-shop-2": ["Shop 2 option", "quarter total"],
};

type Box = { id: string; x: number; y: number; w: number; h: number; num: number };

/** Rewrite recipe plain text to address the reader as you/your. */
function forYou(plain: string): string {
  return plain
    .replace(/with Patrick there/gi, "with you there")
    .replace(/without Patrick/gi, "without you")
    .replace(/if Patrick works at/gi, "if you work at")
    .replace(/\bPatrick\b/g, "you")
    .replace(/More days would narrow it\.?/gi, "More data would improve the estimate.");
}

function colX(col: number): number {
  const usable = WIDTH - LEFT - RIGHT;
  const gap = (usable - 4 * BOX_W) / 3;
  return LEFT + col * (BOX_W + gap);
}

function center(box: Box): { x: number; y: number } {
  return { x: box.x + box.w / 2, y: box.y + box.h / 2 };
}

/**
 * Plain SVG recipe DAG: averages on top, daily results in the middle,
 * quarter totals at the bottom. Numbered boxes match the list below.
 */
export function Recipe({ probe }: { probe: CapstoneProbe }) {
  const numberById = new Map(probe.dag.nodes.map((n, i) => [n.id, i + 1]));
  const periodLength = Number(probe.scenario.params.periodLength) || 60;
  const periodUnit = String(probe.scenario.params.periodUnit ?? "working days");

  const rowBoxY = [24, 152, 280];
  const boxes: Box[] = [];

  COL_IDS.forEach((id, col) => {
    boxes.push({
      id,
      x: colX(col),
      y: rowBoxY[0],
      w: BOX_W,
      h: BOX_H,
      num: numberById.get(id) ?? 0,
    });
  });

  MIDDLE_IDS.forEach((id, col) => {
    boxes.push({
      id,
      x: colX(col),
      y: rowBoxY[1],
      w: BOX_W,
      h: BOX_H,
      num: numberById.get(id) ?? 0,
    });
  });

  const leftPairCenter = (colX(0) + colX(1) + BOX_W) / 2;
  const rightPairCenter = (colX(2) + colX(3) + BOX_W) / 2;
  boxes.push({
    id: "total-shop-1",
    x: leftPairCenter - BOX_W / 2,
    y: rowBoxY[2],
    w: BOX_W,
    h: BOX_H,
    num: numberById.get("total-shop-1") ?? 0,
  });
  boxes.push({
    id: "total-shop-2",
    x: rightPairCenter - BOX_W / 2,
    y: rowBoxY[2],
    w: BOX_W,
    h: BOX_H,
    num: numberById.get("total-shop-2") ?? 0,
  });

  const byId = new Map(boxes.map((b) => [b.id, b]));
  const rowTitles = [
    { title: "Averages", y: rowBoxY[0] + BOX_H / 2 + 4 },
    { title: "Daily results", y: rowBoxY[1] + BOX_H / 2 + 4 },
    { title: "Quarter totals", y: rowBoxY[2] + BOX_H / 2 + 4 },
  ];

  return (
    <div data-capstone="dag" data-nodes={probe.dag.nodes.length} className={styles.card}>
      <p className={styles.title}>How each shop&apos;s quarter total is built</p>
      <p className={styles.note}>
        The estimated averages are used to simulate daily output. Daily results then add up to the
        quarter total for each option.
      </p>

      <div className={styles.chartWrap}>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className={styles.chart}
          style={{ minWidth: 560 }}
          role="img"
          aria-label="Recipe: averages feed daily results, which feed each shop's quarter total"
        >
          <defs>
            <marker
              id="capstone-dag-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink" />
            </marker>
          </defs>

          {rowTitles.map(({ title, y }) => (
            <text
              key={title}
              x={12}
              y={y}
              className="fill-muted text-[11px] font-semibold"
            >
              {title}
            </text>
          ))}

          {probe.dag.edges.map(([fromId, toId]) => {
            const from = byId.get(fromId);
            const to = byId.get(toId);
            if (!from || !to) return null;
            const a = center(from);
            const b = center(to);
            return (
              <line
                key={`${fromId}->${toId}`}
                x1={a.x}
                y1={from.y + from.h + 1}
                x2={b.x}
                y2={to.y - 1}
                className="stroke-ink"
                strokeWidth={1.4}
                markerEnd="url(#capstone-dag-arrow)"
                opacity={0.65}
              />
            );
          })}

          {boxes.map((box) => {
            const lines = SHORT[box.id] ?? [box.id];
            const isTotal = box.id.startsWith("total-");
            const lineH = 14;
            const blockH = lines.length * lineH;
            const textStart = box.y + box.h / 2 - blockH / 2 + lineH - 3;
            return (
              <g key={box.id}>
                <rect
                  x={box.x}
                  y={box.y}
                  width={box.w}
                  height={box.h}
                  rx={14}
                  className={isTotal ? "fill-paper stroke-accent" : "fill-paper stroke-line"}
                  strokeWidth={isTotal ? 2 : 1.4}
                />
                <circle cx={box.x + 14} cy={box.y + 14} r={9} className="fill-accent" opacity={0.12} />
                <text
                  x={box.x + 14}
                  y={box.y + 18}
                  textAnchor="middle"
                  className="fill-accent text-[10px] font-semibold"
                >
                  {box.num}
                </text>
                {lines.map((line, i) => (
                  <text
                    key={`${box.id}-${line}`}
                    x={box.x + box.w / 2}
                    y={textStart + i * lineH}
                    textAnchor="middle"
                    className="fill-ink text-[11px]"
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      <ol className={styles.list}>
        {probe.dag.nodes.map((node, i) => (
          <li key={node.id} className={styles.listItem} value={i + 1}>
            {forYou(node.plain)}
          </li>
        ))}
      </ol>

      <p className={styles.caption}>
        For each option, daily output at each shop depends on where you spend the quarter. Those
        daily totals are added across {periodLength} {periodUnit}, with you at the same shop every
        day. The Shop 1 option uses Shop 1 with you and Shop 2 without you. The Shop 2 option uses
        the reverse.
      </p>
    </div>
  );
}
