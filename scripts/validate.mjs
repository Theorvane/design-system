import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const tokens = JSON.parse(read("tokens/tokens.json"));
const css = read("tokens/tokens.css");
const bridge = read("tokens/tailwind.css");
const kebab = (key) =>
  key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const hex = (token) => {
  assert.equal(token.$type, "color");
  const value = token.$value;
  assert.equal(value.colorSpace, "srgb");
  assert.equal(value.alpha, 1);
  assert.equal(value.components.length, 3);
  assert(value.components.every((c) => Number.isFinite(c) && c >= 0 && c <= 1));
  const result =
    "#" +
    value.components
      .map((c) =>
        Math.round(c * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
      .toUpperCase();
  assert.equal(result, value.hex);
  return result;
};
const base = {};
for (const [group, scale] of Object.entries(tokens.brand)) {
  for (const [step, token] of Object.entries(scale))
    base[`--tv-${group}-${step}`] = hex(token);
}
for (const [key, token] of Object.entries(tokens.typography)) {
  assert.equal(token.$type, "fontFamily");
  assert(token.$value.every((v) => typeof v === "string" && v.length));
  base[`--tv-font-${key}`] = token.$value
    .map((v) => (v.includes(" ") ? JSON.stringify(v) : v))
    .join(", ");
}
for (const [key, token] of Object.entries(tokens.radius)) {
  if (key === "tile") {
    assert.equal(token.$type, "number");
    assert.equal(token.$value, 0.22);
    base[`--tv-radius-${key}`] = `${token.$value * 100}%`;
  } else {
    assert.equal(token.$type, "dimension");
    assert.equal(token.$value.unit, "px");
    assert(Number.isFinite(token.$value.value));
    base[`--tv-radius-${key}`] = `${token.$value.value}px`;
  }
}
const semantics = Object.fromEntries(
  Object.entries(tokens.semantic).map(([mode, values]) => [
    mode,
    Object.fromEntries(
      Object.entries(values).map(([key, token]) => [
        `--tv-${kebab(key)}`,
        hex(token),
      ]),
    ),
  ]),
);
assert.deepEqual(Object.keys(semantics).sort(), ["dark", "light"]);
assert.deepEqual(
  Object.keys(semantics.light).sort(),
  Object.keys(semantics.dark).sort(),
);
assert.equal(
  tokens.$extensions["org.theorvane.design-system"].version,
  "2.0.0",
);
assert.deepEqual(
  Object.keys(
    tokens.$extensions["org.theorvane.design-system"].productMapping,
  ).sort(),
  ["Graphstead", "IAMRouter", "OpenScene"],
);

const declarations = (body) => {
  const result = {};
  for (const line of body
    .split(";")
    .map((v) => v.trim())
    .filter(Boolean)) {
    const match = line.match(/^(--[a-z0-9-]+)\s*:\s*(.+)$/s);
    assert(match, `Invalid declaration: ${line}`);
    assert(!(match[1] in result), `Duplicate variable: ${match[1]}`);
    result[match[1]] = match[2]
      .trim()
      .replace(/#[0-9a-f]{6}/gi, (v) => v.toUpperCase());
  }
  return result;
};
const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
const blocks = [...clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
  selector: m[1].trim(),
  values: declarations(m[2]),
}));
assert.equal(
  blocks.length,
  4,
  "Expected default, automatic, explicit light and explicit dark blocks",
);
const expectedBlocks = [
  [":root", { ...base, ...semantics.light }],
  [
    ':root:not([data-theme="light"]):not([data-theme="dark"]):not(.dark)',
    semantics.dark,
  ],
  ['[data-theme="light"]', semantics.light],
  ['[data-theme="dark"],\n.dark', semantics.dark],
];
assert.match(clean, /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{/);
blocks.forEach((block, i) => {
  assert.equal(block.selector, expectedBlocks[i][0]);
  assert.deepEqual(
    block.values,
    expectedBlocks[i][1],
    `CSS parity: ${block.selector}`,
  );
});
console.log(
  `PASS JSON and exact CSS parity: ${Object.keys(base).length} base + ${Object.keys(semantics.light).length} semantic variables per theme`,
);

assert.match(bridge, /@import\s+"\.\/tokens\.css";/);
assert(existsSync(fileURLToPath(new URL("tokens/tokens.css", root))));
const theme = bridge.match(/@theme\s+inline\s*\{([^{}]*)\}/);
assert(theme, "Tailwind v4 @theme inline is required");
const expectedBridge = {};
for (const name of Object.keys({ ...base, ...semantics.light })) {
  const target = name.startsWith("--tv-font-")
    ? name.replace("--tv-font-", "--font-")
    : name.startsWith("--tv-radius-")
      ? name.replace("--tv-radius-", "--radius-")
      : name.replace("--tv-", "--color-tv-");
  expectedBridge[target] = `var(${name})`;
}
assert.deepEqual(declarations(theme[1]), expectedBridge);
const pkg = JSON.parse(read("package.json"));
assert.equal(pkg.name, "@theorvane/design-system");
assert.equal(pkg.version, "2.4.0");
assert.equal(pkg.license, "MIT");
assert.equal(pkg.peerDependencies.react, "^18.2.0 || ^19.0.0");
assert.equal(pkg.peerDependencies["react-dom"], "^18.2.0 || ^19.0.0");
assert.deepEqual(
  Object.fromEntries(
    Object.entries(pkg.exports).filter(([key]) =>
      ["./tokens.json", "./tokens.css", "./tailwind.css"].includes(key),
    ),
  ),
  {
    "./tokens.json": "./tokens/tokens.json",
    "./tokens.css": "./tokens/tokens.css",
    "./tailwind.css": "./tokens/tailwind.css",
  },
);
for (const entry of Object.values(pkg.exports)) {
  for (const path of typeof entry === "string" ? [entry] : Object.values(entry))
    assert(existsSync(new URL(path, root)));
}
console.log("PASS Tailwind import, complete bridge and package exports");

// WCAG 2.1 relative luminance and contrast ratio, without rounding for assertions.
const luminance = (color) => {
  assert.match(color, /^#[0-9A-F]{6}$/i);
  const channels = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
};
const ratio = (a, b) =>
  (Math.max(luminance(a), luminance(b)) + 0.05) /
  (Math.min(luminance(a), luminance(b)) + 0.05);
let assertions = 0;
const check = (label, foreground, background) => {
  const value = ratio(foreground, background);
  assert(value >= 4.5, `${label}: ${value.toFixed(4)}:1 is below 4.5:1`);
  assertions++;
  console.log(
    `PASS ${label}: ${foreground} on ${background} = ${value.toFixed(2)}:1`,
  );
};
for (const [mode, values] of Object.entries(tokens.semantic)) {
  const get = (key) => hex(values[key]);
  for (const surface of ["bg", "surface", "surfaceElevated"]) {
    for (const foreground of [
      "fg",
      "fgMuted",
      "accent",
      "accentHover",
      "success",
      "warning",
      "danger",
      "info",
    ]) {
      check(`${mode} ${foreground}/${surface}`, get(foreground), get(surface));
    }
  }
  for (const fill of ["accent", "accentHover"])
    check(`${mode} accentFg/${fill}`, get("accentFg"), get(fill));
  check(
    `${mode} accentSoftFg/accentSoft`,
    get("accentSoftFg"),
    get("accentSoft"),
  );
  for (const status of ["success", "warning", "danger", "info"]) {
    check(`${mode} ${status}/${status}Soft`, get(status), get(`${status}Soft`));
  }
}
for (const [foreground, background] of [
  ["#C8135B", "#FFFFFF"],
  ["#B00F50", "#FFF0F6"],
  ["#141416", "#FF4D94"],
  ["#FF8AB8", "#2A121D"],
  ["#157038", "#EEFBF3"],
  ["#9A4A06", "#FEF6E7"],
  ["#B91C1C", "#FEF2F2"],
  ["#1D4ED8", "#EFF6FF"],
]) {
  check("Required reference pair", foreground, background);
}
console.log(`PASS all ${assertions} WCAG 2.1 AA text contrast assertions`);

// Identifying boundaries and focus indicators require >=3:1 against their surface.
for (const [mode, values] of Object.entries(tokens.semantic)) {
  for (const indicator of ["ring", "accent", "fgMuted"]) {
    for (const surface of ["bg", "surface", "surfaceElevated"]) {
      const value = ratio(hex(values[indicator]), hex(values[surface]));
      assert(
        value >= 3,
        `${mode} ${indicator}/${surface}: identifying boundary below 3:1`,
      );
    }
  }
}
assert(
  !/#[0-9a-f]{3,8}\b/i.test(read("src/styles.css")),
  "Component CSS must consume tokens, not duplicate hex colors",
);
console.log(
  "PASS 18 non-text ring/control contrast assertions and token-only component colors",
);

// Validate the rendered-color bounds of the additive component craft layer.
// A translucent surface is checked against both luminance extrema; every
// channel of any intervening backdrop lies between these bounds.
const componentCSS = read("src/styles.css");
const percent = (name) => {
  const match = componentCSS.match(new RegExp(`${name}:\\s*([0-9.]+)%;`));
  assert(match, `Missing style parameter ${name}`);
  const alpha = Number(match[1]) / 100;
  assert(alpha >= 0 && alpha <= 1);
  return alpha;
};
const composite = (foreground, background, alpha) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(
        parseInt(foreground.slice(i, i + 2), 16) * alpha +
          parseInt(background.slice(i, i + 2), 16) * (1 - alpha),
      )
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase();
const glassAlpha = percent("--tv-ui-glass-opacity");
const badgeTint = percent("--tv-ui-badge-tint");
const controlAlpha = percent("--tv-ui-control-strength");
let derived = 0;
for (const [mode, values] of Object.entries(tokens.semantic)) {
  const get = (key) => hex(values[key]);
  for (const backdrop of ["#000000", "#FFFFFF"]) {
    const glass = composite(get("surface"), backdrop, glassAlpha);
    for (const foreground of [
      "fg",
      "fgMuted",
      "accent",
      "accentHover",
      "success",
      "warning",
      "danger",
      "info",
    ]) {
      assert(
        ratio(get(foreground), glass) >= 4.5,
        `${mode} ${foreground}: glass text below AA on ${backdrop}`,
      );
      derived++;
    }
  }
  for (const fill of ["accent", "accentHover"]) {
    assert(
      ratio(get("accentFg"), get(fill)) >= 4.5,
      `${mode} flat CTA below AA`,
    );
    derived++;
  }
  // Quiet badge tints retain semantic text; callout bodies are neutral.
  const tones = [
    ["accentSoftFg", "accentSoft"],
    ["success", "successSoft"],
    ["warning", "warningSoft"],
    ["danger", "dangerSoft"],
    ["info", "infoSoft"],
  ];
  for (const [foreground, soft] of tones) {
    assert(
      ratio(get(foreground), composite(get(soft), get("surface"), badgeTint)) >=
        4.5,
      `${mode} quiet badge below AA`,
    );
    derived++;
  }
  for (const foreground of [
    "fgMuted",
    "fg",
    ...tones.map(([foreground]) => foreground),
  ]) {
    assert(
      ratio(get(foreground), get("surface")) >= 4.5,
      `${mode} neutral callout text below AA`,
    );
    derived++;
  }
  const boundary = composite(get("fgMuted"), get("surface"), controlAlpha);
  for (const surface of ["bg", "surface", "surfaceElevated"]) {
    assert(
      ratio(boundary, get(surface)) >= 3,
      `${mode}: refined control boundary below 3:1`,
    );
    derived++;
  }
}
console.log(
  `PASS ${derived} derived matte/flat-CTA/badge/callout/control contrast assertions`,
);

let tabAssertions = 0;
for (const [mode, values] of Object.entries(tokens.semantic)) {
  const get = (key) => hex(values[key]);
  const border = composite(get("fgMuted"), get("surface"), controlAlpha);
  for (const surface of ["surface", "surfaceElevated"]) {
    assert(
      ratio(get("fg"), get(surface)) >= 3,
      `${mode}: persistent tab indicator below 3:1`,
    );
    assert(
      ratio(border, get(surface)) >= 3,
      `${mode}: persistent tab border below 3:1`,
    );
    tabAssertions += 2;
  }
  assert(
    ratio(get("fg"), get("surface")) >= 4.5,
    `${mode}: selected tab text below AA`,
  );
  assert(
    ratio(get("fgMuted"), get("surfaceElevated")) >= 4.5,
    `${mode}: inactive tab text below AA`,
  );
  tabAssertions += 2;
}
console.log(
  `PASS ${tabAssertions} persistent neutral-tab indicator/border/text contrast assertions`,
);
