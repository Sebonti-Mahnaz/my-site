import type { CapstoneProbe } from "@/lib/capstone-helpers";

/** Depth of each node from the roots (nodes with no incoming edges). */
function depths(probe: CapstoneProbe): Map<string, number> {
  const incoming = new Map<string, string[]>();
  for (const n of probe.dag.nodes) incoming.set(n.id, []);
  for (const [from, to] of probe.dag.edges) {
    incoming.get(to)?.push(from);
  }

  const memo = new Map<string, number>();
  const depthOf = (id: string, stack: Set<string>): number => {
    if (memo.has(id)) return memo.get(id)!;
    if (stack.has(id)) return 0;
    stack.add(id);
    const parents = incoming.get(id) ?? [];
    const d = parents.length === 0 ? 0 : 1 + Math.max(...parents.map((p) => depthOf(p, stack)));
    stack.delete(id);
    memo.set(id, d);
    return d;
  };

  for (const n of probe.dag.nodes) depthOf(n.id, new Set());
  return memo;
}

/** Parents listed before each child, using the problem's edge list. */
function parentsOf(probe: CapstoneProbe): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const n of probe.dag.nodes) map.set(n.id, []);
  for (const [from, to] of probe.dag.edges) {
    map.get(to)?.push(from);
  }
  return map;
}

/** Short plain label for a shop-day input that feeds a quarter total. */
function shopDayLabel(id: string): string {
  const shop = id.includes("shop-1") ? "Shop 1" : id.includes("shop-2") ? "Shop 2" : id;
  if (id.includes("without")) return `${shop} without Patrick`;
  if (id.includes("-with") || id.endsWith("with")) return `${shop} with Patrick`;
  return id;
}

/**
 * Plain-language recipe: one line per node, indented by how deep it sits
 * in the graph. No formulas or spread numbers.
 */
export function Recipe({ probe }: { probe: CapstoneProbe }) {
  const depth = depths(probe);
  const parents = parentsOf(probe);

  // Keep the problem's node order, which already follows the recipe.
  const lines = probe.dag.nodes.map((node) => ({
    node,
    d: depth.get(node.id) ?? 0,
    parentIds: parents.get(node.id) ?? [],
  }));

  return (
    <div
      data-capstone="dag"
      data-nodes={probe.dag.nodes.length}
      className="mt-4 rounded-lg border border-line bg-surface p-4"
    >
      <ol className="space-y-3 text-sm">
        {lines.map(({ node, d, parentIds }) => {
          const isOptionTotal = node.repeat === "result";
          return (
            <li
              key={node.id}
              style={{ marginLeft: `${d * 1.25}rem` }}
              className="max-w-prose"
            >
              {parentIds.length > 0 ? (
                <span className="mr-1 text-muted" aria-hidden="true">
                  →
                </span>
              ) : null}
              <span className="text-ink">{node.plain}</span>
              {isOptionTotal && parentIds.length > 0 ? (
                <ul className="mt-1 space-y-1">
                  {[...parentIds]
                    .sort((a, b) => a.localeCompare(b))
                    .map((id) => (
                      <li key={id} className="text-muted" style={{ marginLeft: "1.25rem" }}>
                        <span className="mr-1" aria-hidden="true">
                          →
                        </span>
                        {shopDayLabel(id)}
                      </li>
                    ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ol>

      {/* === SENTENCE PLACEHOLDER: how the recipe fits together === */}
      <p className="mt-4 max-w-prose text-sm text-muted">
      For each option, we estimate how many cars each shop could fix on a working day based on where you are. We add up the cars from both shops over 60 working days, with you at the same shop every day.
      </p>
    </div>
  );
}
