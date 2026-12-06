// Builds the static site that https://w3id.org/ensim/ redirects to (docs/w3id/.htaccess): the
// generated vocabulary and JSON-LD context, plus an HTML page with one anchor per term.
// Run with: node scripts/build-site.mjs <outDir>   (the Pages workflow does this)
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { build, NAMESPACE } from "./generate-jsonld.mjs";

const out = process.argv[2] || "site";
mkdirSync(out, { recursive: true });
const { context, ttl } = build();
writeFileSync(path.join(out, "context.jsonld"), context);
writeFileSync(path.join(out, "ensim.ttl"), ttl);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Read terms back from the generated Turtle so the page shows exactly what is published.
const terms = [];
for (const block of ttl.split("\n\n")) {
  const m = block.match(/^ensim:(\S+) a (rdfs:Class|rdf:Property) ;/m);
  if (!m) continue;
  const comment = (block.match(/rdfs:comment "((?:[^"\\]|\\.)*)"@en/) || [])[1] || "";
  terms.push({ name: m[1], kind: m[2] === "rdfs:Class" ? "Class" : "Property", comment: comment.replace(/\\"/g, '"') });
}
const section = (kind) =>
  terms
    .filter((t) => t.kind === kind)
    .map((t) => `<dt id="${t.name}"><code>ensim:${t.name}</code></dt><dd>${esc(t.comment)}</dd>`)
    .join("\n");
writeFileSync(
  path.join(out, "index.html"),
  `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>ENSIM org-doctrine vocabulary</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:52rem;margin:2rem auto;padding:0 1rem}dt{margin-top:1rem;font-weight:600}dd{margin-left:1.5rem}</style>
</head><body>
<h1>ENSIM org-doctrine vocabulary</h1>
<p>Namespace <code>${NAMESPACE}</code>. IRIs for the type and field names of
<a href="https://github.com/semanticarchitectures/ensim">ENSIM</a>'s org-doctrine model, generated from its
JSON Schema (AKS ADR 0016). Labels and descriptions only; JSON Schema remains ENSIM's operational model.</p>
<p>Downloads: <a href="ensim.ttl">ensim.ttl</a> (Turtle) · <a href="context.jsonld">context.jsonld</a> (JSON-LD 1.1 context)</p>
<h2>Classes</h2><dl>
${section("Class")}
</dl><h2>Properties</h2><dl>
${section("Property")}
</dl></body></html>
`
);
console.log(`wrote ${out}/index.html, ensim.ttl, context.jsonld`);
