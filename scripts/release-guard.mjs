import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function validateRelease({ event, ref, repository, version, dryRun }) {
  assert.equal(
    repository.toLowerCase(),
    "theorvane/design-system",
    "Only the owning repository may publish",
  );
  assert.match(
    version,
    /^\d+\.\d+\.\d+$/,
    "Release requires a stable semantic version",
  );
  if (event === "push") {
    assert.equal(
      ref,
      `refs/tags/v${version}`,
      "Tag must exactly match package.json version",
    );
    return { dryRun: false, version };
  }
  assert.equal(event, "workflow_dispatch", "No PR or branch push may publish");
  assert.equal(
    ref,
    "refs/heads/main",
    "Manual release must use protected main",
  );
  assert(
    ["true", "false"].includes(dryRun),
    "Explicit boolean dry-run input required",
  );
  return { dryRun: dryRun === "true", version };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.equal(pkg.name, "@theorvane/design-system");
  assert.deepEqual(pkg.publishConfig, {
    registry: "https://npm.pkg.github.com",
    access: "public",
  });
  const result = validateRelease({
    event: process.env.GITHUB_EVENT_NAME,
    ref: process.env.GITHUB_REF,
    repository: process.env.GITHUB_REPOSITORY ?? "",
    version: pkg.version,
    dryRun: process.env.RELEASE_DRY_RUN,
  });
  console.log(
    `Validated ${result.dryRun ? "dry-run" : "publication"} request for ${result.version}`,
  );
}
