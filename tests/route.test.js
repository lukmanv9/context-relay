import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { route } from "@forge/api";

// Regression: route`${path}` with a whole pre-built path is blocked by the
// Forge runtime ("Disallowing path manipulation attempt") — this is what
// the deployed panel showed in v2.2.0. The literal path must be in the
// template at each call site; only variable segments are interpolated.
test("route tag blocks whole-path interpolation, allows literal paths", () => {
  assert.throws(
    () => route`${"/rest/api/3/issue/MOBL-58?fields=summary"}`,
    /Disallowing path manipulation attempt/,
  );
  const ok = route`/rest/api/3/issue/${"MOBL-58"}?fields=${"summary,status"}`;
  assert.match(JSON.stringify(ok), /\/rest\/api\/3\/issue\/MOBL-58\?fields=summary%2Cstatus/);
});

test("every route call in src/index.js uses a literal /rest path", () => {
  const raw = readFileSync(new URL("../src/index.js", import.meta.url), "utf8");
  const src = raw.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
  assert.ok(!/route`\$\{/.test(src), "route`${...}` whole-path interpolation found");
  const calls = [...src.matchAll(/route`([^`]*)`/g)].map((m) => m[1]);
  assert.ok(calls.length >= 3, `expected >=3 route call sites, got ${calls.length}`);
  for (const c of calls) assert.ok(c.startsWith("/rest/api/3/"), `bad route literal: ${c}`);
  assert.ok(!src.includes("encodeURIComponent"), "route encodes query values itself");
});
