// JSON Cleanup Sprint — entry generator.
//
// The bounty gate runs this file and reads /output/entry.txt. That text is
// itself the submitted JavaScript program: it reads a JSON array of objects
// from stdin, keeps only the first record for each id, sorts the survivors
// by numeric id ascending, and writes only the resulting JSON array to
// stdout. This generator simply writes that program text out, verbatim.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const entry = `// JSON Cleanup: first record per id wins, sorted by numeric id.
let s = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => { s += chunk; });
process.stdin.on("end", () => {
  const text = s.trim(); // also strips a BOM; empty means no records
  const rows = text ? JSON.parse(text) : [];
  // One pass by id: first record kept whole, duplicates dropped.
  const byId = new Map();
  for (const row of rows) {
    if (!byId.has(row.id)) byId.set(row.id, row);
  }
  // Sort survivors only; > / < (not subtraction) stays exact for
  // large safe-integer ids at either extreme.
  const out = [...byId.values()]
    .sort((a, b) => (a.id > b.id) - (a.id < b.id));
  process.stdout.write(JSON.stringify(out));
});
`;

// Write to the grader-provided output directory, falling back to
// ./output under the current working directory (never the script dir).
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), entry, "utf8");
