import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { THEMES, applyTheme } from "../dist/themes.js";
import { mix, contrast } from "./theme-colors.mjs";

const read = (path) => readFileSync(path, "utf8");
const data = JSON.parse(read("themes/themes.json"));
const canonical = JSON.parse(read("tokens/tokens.json"));
const keys = Object.keys(canonical.semantic.light);
const kebab = (key) => key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const matrix = [];
assert.equal(data.themes.length, 7);
assert.deepEqual(
  THEMES.map((theme) => theme.id),
  data.themes.map((theme) => theme.id),
);
assert.equal(applyTheme(null, "theorvane", "light"), false);
const styles = read("src/styles.css");
assert(styles.includes('@import "../themes/theorvane.css";'));
for (const id of data.themes
  .map((theme) => theme.id)
  .filter((id) => id !== "theorvane"))
  assert(!styles.includes(id), "Default CSS must not bundle preset styles");
for (const entry of data.themes) {
  const css = read(`themes/${entry.id}.css`);
  assert.match(css, /@import "..\/tokens\/tokens.css";/);
  const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => ({
    selector: match[1].trim(),
    body: match[2],
  }));
  assert.equal(blocks.length, 4);
  const expectedModes = ["light", "dark", "light", "dark"];
  blocks.forEach((block, index) => {
    const declarations = [
      ...block.body.matchAll(/(--tv-[a-z-]+)\s*:\s*(#[0-9A-F]{6});/g),
    ];
    assert.equal(declarations.length, keys.length);
    assert.equal(
      new Set(declarations.map((match) => match[1])).size,
      keys.length,
    );
    assert.deepEqual(
      Object.fromEntries(declarations.map((match) => [match[1], match[2]])),
      Object.fromEntries(
        Object.entries(entry.variants[expectedModes[index]]).map(
          ([key, value]) => ["--tv-" + kebab(key), value],
        ),
      ),
    );
    assert(
      block.selector.includes(`[data-theme="${entry.id}"]`),
      "No unscoped preset declarations",
    );
  });
  for (const [mode, v] of Object.entries(entry.variants)) {
    assert.deepEqual(Object.keys(v), keys);
    if (entry.id === "theorvane")
      assert.deepEqual(
        v,
        Object.fromEntries(
          Object.entries(canonical.semantic[mode]).map(([key, token]) => [
            key,
            token.$value.hex,
          ]),
        ),
      );
    const text = [],
      nonText = [];
    const check = (a, b, kind = "text") => {
      assert.match(v[a] ?? a, /^#[0-9A-F]{6}$/);
      assert.match(v[b] ?? b, /^#[0-9A-F]{6}$/);
      const ratio = contrast(v[a] ?? a, v[b] ?? b);
      assert(
        ratio >= (kind === "text" ? 4.5 : 3),
        `${entry.id}/${mode}: ${a}/${b} ${ratio.toFixed(4)} fails ${kind}`,
      );
      (kind === "text" ? text : nonText).push(ratio);
    };
    for (const surface of ["bg", "surface", "surfaceElevated"]) {
      for (const fg of [
        "fg",
        "fgMuted",
        "accent",
        "accentHover",
        "success",
        "warning",
        "danger",
        "info",
      ])
        check(fg, surface);
      for (const fg of ["ring", "accent", "fgMuted"])
        check(fg, surface, "non-text");
      check("accentMark", surface, "non-text"); // graphical marks / large-type threshold, not body text
      check(mix(v.fgMuted, v.surface, 0.82), surface, "non-text");
    }
    for (const fill of ["accent", "accentHover"]) check("accentFg", fill);
    check("accentSoftFg", "accentSoft");
    for (const status of ["success", "warning", "danger", "info"]) {
      check(status, status + "Soft");
      check(status, mix(v[status + "Soft"], v.surface, 0.3));
    }
    check("accentSoftFg", mix(v.accentSoft, v.surface, 0.3));
    for (const backdrop of ["#000000", "#FFFFFF"]) {
      const matte = mix(v.surface, backdrop, 0.98);
      for (const fg of [
        "fg",
        "fgMuted",
        "accent",
        "accentHover",
        "success",
        "warning",
        "danger",
        "info",
      ])
        check(fg, matte);
    }
    for (const surface of ["surface", "surfaceElevated"]) {
      check("fg", surface, "non-text"); // persistent tab indicator
      check(mix(v.fgMuted, v.surface, 0.82), surface, "non-text"); // tab border
    }
    check("fg", "surface");
    check("fgMuted", "surfaceElevated");
    matrix.push({
      id: entry.id,
      mode,
      textAssertions: text.length,
      nonTextAssertions: nonText.length,
      minText: Math.min(...text),
      minNonText: Math.min(...nonText),
      accent: v.accent,
      background: v.bg,
    });
  }
}
// all.css stays opt-in and imports each preset exactly once.
assert.deepEqual(
  [...read("themes/all.css").matchAll(/@import "\.\/([^"/]+)\.css";/g)].map(
    (match) => match[1],
  ),
  data.themes.map((theme) => theme.id),
);
mkdirSync(".cache", { recursive: true });
writeFileSync(
  ".cache/theme-matrix.json",
  JSON.stringify(matrix, null, 2) + "\n",
);
console.log(
  `PASS all 14 theme variants: ${matrix.reduce((n, row) => n + row.textAssertions + row.nonTextAssertions, 0)} text/status/matte/focus/control/persistent-tab assertions`,
);
for (const row of matrix)
  console.log(
    `  ${row.id}/${row.mode}: text >=${row.minText.toFixed(2)}:1; non-text >=${row.minNonText.toFixed(2)}:1`,
  );
