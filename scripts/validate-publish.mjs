import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseDocument } from "yaml";
import { validateRelease } from "./release-guard.mjs";

const document = parseDocument(
  readFileSync(".github/workflows/publish-package.yml", "utf8"),
  { uniqueKeys: true },
);
assert.deepEqual(document.errors, []);
const workflow = document.toJS();
assert.deepEqual(workflow.permissions, { contents: "read", packages: "write" });
assert.deepEqual(workflow.on.push, { tags: ["v*.*.*"] });
assert(!workflow.on.pull_request && !workflow.on.push.branches);
assert.equal(workflow.on.workflow_dispatch.inputs.dry_run.default, true);
assert.equal(workflow.on.workflow_dispatch.inputs.dry_run.type, "boolean");
const steps = workflow.jobs.publish.steps;
for (const command of [
  "node scripts/release-guard.mjs",
  "git merge-base --is-ancestor HEAD origin/main",
  "npm ci",
  "npm run build",
  "npm run typecheck",
  "npm test",
  "npm run test:pack",
  "npm run test:browser",
])
  assert(
    steps.some((step) => step.run === command),
    `Missing release validation ${command}`,
  );
const publish = steps.find((step) => step.run === "npm publish");
assert.equal(
  publish.if,
  "github.event_name == 'push' || inputs.dry_run == false",
);
assert.equal(publish.env.NODE_AUTH_TOKEN, "${{ secrets.GITHUB_TOKEN }}");
assert(
  steps.findIndex((step) => step.run === "npm run test:browser") <
    steps.indexOf(publish),
);
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
assert.equal(pkg.name, "@theorvane/design-system");
assert.deepEqual(pkg.publishConfig, {
  registry: "https://npm.pkg.github.com",
  access: "public",
});
const input = {
  event: "push",
  ref: `refs/tags/v${pkg.version}`,
  repository: "Theorvane/design-system",
  version: pkg.version,
  dryRun: "",
};
assert.deepEqual(validateRelease(input), {
  dryRun: false,
  version: pkg.version,
});
assert.equal(
  validateRelease({
    ...input,
    event: "workflow_dispatch",
    ref: "refs/heads/main",
    dryRun: "true",
  }).dryRun,
  true,
);
assert.equal(
  validateRelease({
    ...input,
    event: "workflow_dispatch",
    ref: "refs/heads/main",
    dryRun: "false",
  }).dryRun,
  false,
);
for (const invalid of [
  { event: "pull_request" },
  { ref: "refs/heads/main" },
  { ref: "refs/tags/v0.0.0" },
  { repository: "someone/fork" },
  { event: "workflow_dispatch", ref: "refs/heads/feature", dryRun: "false" },
  { event: "workflow_dispatch", ref: "refs/heads/main", dryRun: "" },
])
  assert.throws(() => validateRelease({ ...input, ...invalid }));
console.log(
  "PASS publish YAML, minimal permissions, event/version/main guards, dry-run defaults and no PR publication",
);
