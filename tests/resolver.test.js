import { test } from "node:test";
import assert from "node:assert/strict";

// Regression: @forge/resolver v2 default import is the CJS namespace object
// under ESM, so `new Resolver()` threw "namespaceObject is not a constructor"
// in the deployed panel. Importing the entry point must not throw, and the
// handler must answer without an issue context.
test("resolver handler loads and answers without issue context", async () => {
  const { handler } = await import("../src/index.js");
  assert.equal(typeof handler, "function");
  const res = await handler(
    { call: { functionKey: "getHandoff" }, context: { extension: {} } },
    {},
  );
  assert.deepEqual(res, { error: "Open Context Relay from a Jira issue." });
});
