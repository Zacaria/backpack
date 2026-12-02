import { motion, useReducedMotion } from "motion/react";
export function DiffView({ diff }: { diff: string }) {
  const reduced = useReducedMotion();
  let old = 0,
    current = 0;
  const lines = diff
    .split("\n")
    .filter(
      (line) =>
        !line.startsWith("===") &&
        !line.startsWith("---") &&
        !line.startsWith("+++") &&
        !line.startsWith("Index:"),
    )
    .map((line, i) => {
      const hunk = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
      if (hunk) {
        old = Number(hunk[1]);
        current = Number(hunk[2]);
        return { line, i, kind: "hunk", a: "", b: "" };
      }
      if (line.startsWith("+")) return { line, i, kind: "added", a: "", b: current++ };
      if (line.startsWith("-")) return { line, i, kind: "removed", a: old++, b: "" };
      if (line.startsWith(" ")) return { line, i, kind: "context", a: old++, b: current++ };
      return { line, i, kind: "hunk", a: "", b: "" };
    });
  return (
    <div className="diff" aria-label="Changes">
      <div className="diff-inner">
        {lines.map(({ line, i, kind, a, b }) => (
          <motion.div
            key={i}
            className={`diff-line ${kind}`}
            initial={reduced ? false : { opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.14, delay: reduced ? 0 : Math.min(i * 0.012, 0.12) }}
          >
            <span className="line-number">{a}</span>
            <span className="line-number">{b}</span>
            <span>{line || " "}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
