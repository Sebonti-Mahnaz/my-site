import type { CapstoneProbe } from "@/lib/capstone-helpers";

const WIDTH = 720;
const HEIGHT = 340;
const BOX_W = 140;
const BOX_H = 52;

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
  "avg-shop-1-with": ["Shop 1 average", "with Patrick"],
  "avg-shop-2-without": ["Shop 2 average", "without Patrick"],
  "avg-shop-1-without": ["Shop 1 average", "without Patrick"],
  "avg-shop-2-with": ["Shop 2 average", "with Patrick"],
  "cars-shop-1-with": ["Shop 1 with", "Patrick"],
  "cars-shop-2-without": ["Shop 2 without", "Patrick"],
  "cars-shop-1-without": ["Shop 1 without", "Patrick"],
  "cars-shop-2-with": ["Shop 2 with", "Patrick"],
  "total-shop-1": ["Shop 1 option", "quarter total"],
  "total-shop-2": ["Shop 2 option", "quarter total"],
};

type Box = { id: string; x: number; y: number; w: number; h: number; num: number };

function colX(col: number, cols: number, boxW: number): number {
  const gap = (WIDTH - cols * boxW) / (cols + 1);
  return gap + col * (boxW + gap);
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

  const topY = 24;
  const midY = 130;
  const botY = 250;

  const boxes: Box[] = [];

  COL_IDS.forEach((id, col) => {
    boxes.push({
      id,
      x: colX(col, 4, BOX_W),
      y: topY,
      w: BOX_W,
      h: BOX_H,
      num: numberById.get(id) ?? 0,
    });
  });

  MIDDLE_IDS.forEach((id, col) => {
    boxes.push({
      id,
      x: colX(col, 4, BOX_W),
      y: midY,
      w: BOX_W,
      h: BOX_H,
      num: numberById.get(id) ?? 0,
    });
  });

  // Shop 1 total under cols 0–1; Shop 2 total under cols 2–3.
  const leftPairCenter = (colX(0, 4, BOX_W) + colX(1, 4, BOX_W) + BOX_W) / 2;
  const rightPairCenter = (colX(2, 4, BOX_W) + colX(3, 4, BOX_W) + BOX_W) / 2;
  boxes.push({
    id: "total-shop-1",
    x: leftPairCenter - BOX_W / 2,
    y: botY,
    w: BOX_W,
    h: BOX_H,
    num: numberById.get("total-shop-1") ?? 0,
  });
  boxes.push({
    id: "total-shop-2",
    x: rightPairCenter - BOX_W / 2,
    y: botY,
    w: BOX_W,
    h: BOX_H,
    num: numberById.get("total-shop-2") ?? 0,
  });

  const byId = new Map(boxes.map((b) => [b.id, b]));

  return (
    <div
      data-capstone="dag"
      data-nodes={probe.dag.nodes.length}
      className="mt-4 rounded-lg border border-line bg-surface p-4"
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full"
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

        {probe.dag.edges.map(([fromId, toId]) => {
          const from = byId.get(fromId);
          const to = byId.get(toId);
          if (!from || !to) return null;
          const a = center(from);
          const b = center(to);
          const x1 = a.x;
          const y1 = from.y + from.h;
          const x2 = b.x;
          const y2 = to.y;
          return (
            <line
              key={`${fromId}->${toId}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className="stroke-ink"
              strokeWidth={1.5}
              markerEnd="url(#capstone-dag-arrow)"
            />
          );
        })}

        {boxes.map((box) => {
          const lines = SHORT[box.id] ?? [box.id];
          return (
            <g key={box.id}>
              <rect
                x={box.x}
                y={box.y}
                width={box.w}
                height={box.h}
                rx={6}
                className="fill-paper stroke-line"
                strokeWidth={1.5}
              />
              <text
                x={box.x + 10}
                y={box.y + 16}
                className="fill-accent text-[11px] font-semibold"
              >
                {box.num}
              </text>
              {lines.map((line, i) => (
                <text
                  key={line}
                  x={box.x + box.w / 2}
                  y={box.y + 28 + i * 14}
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

      <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm">
        {probe.dag.nodes.map((node) => (
          <li key={node.id} className="max-w-prose text-ink">
            {node.plain}
          </li>
        ))}
      </ol>

      {/* === SENTENCE: how the recipe fits together === */}
      <p className="mt-4 max-w-prose text-sm text-muted">
        For each option, we estimate how many cars each shop could fix on a working day based on
        where you are. We add up the cars from both shops over 60 working days, with you at the same
        shop every day.
      </p>
    </div>
  );
}
