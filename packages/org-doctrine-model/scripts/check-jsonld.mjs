// Fails if jsonld/ is not what scripts/generate-jsonld.mjs generates from the current schema, so the
// published vocabulary cannot drift from the schema (AGENTS.md Section 5; AKS ADR 0016).
import { readFileSync } from "node:fs";
import path from "node:path";
import { build, outDir } from "./generate-jsonld.mjs";

const { context, ttl } = build();
let stale = [];
for (const [file, expected] of [["context.jsonld", context], ["ensim.ttl", ttl]]) {
  let actual = "";
  try {
    actual = readFileSync(path.join(outDir, file), "utf8");
  } catch {
    actual = null;
  }
  if (actual !== expected) stale.push(file);
}
if (stale.length) {
  console.error(`jsonld/${stale.join(", jsonld/")} out of date: run \`npm run generate-jsonld\``);
  process.exit(1);
}
console.log("jsonld/ matches schema/");
