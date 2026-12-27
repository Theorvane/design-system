import assert from "node:assert/strict";
import { build } from "vite";
import { chromium } from "playwright";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { runLayerRegression } from "./layer-regression.mjs";

const require = createRequire(import.meta.url);
const root = process.cwd();
const output = resolve(
  process.env.THEORVANE_PREVIEW_DIR || "artifacts/preview",
);
const built = resolve(".cache/showcase");
mkdirSync(output, { recursive: true });
await build({
  configFile: false,
  root: resolve("examples"),
  base: "./",
  build: {
    outDir: built,
    emptyOutDir: true,
    assetsInlineLimit: 1000000,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      onwarn(warning, warn) {
        if (warning.code !== "MODULE_LEVEL_DIRECTIVE") warn(warning);
      },
    },
  },
});
let html = readFileSync(join(built, "index.html"), "utf8");
html = html.replace(
  /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
  (_, path) =>
    `<script type="module">${readFileSync(join(built, path), "utf8").replace(/<\/script/gi, "<\\/script")}</script>`,
);
html = html.replace(
  /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
  (_, path) => `<style>${readFileSync(join(built, path), "utf8")}</style>`,
);
assert(
  !/(?:src|href)="\.\/assets\//.test(html),
  "Preview must be self-contained",
);
writeFileSync(join(output, "preview.html"), html);
const server = createServer((req, res) => {
  res.setHeader("Content-Type", "text/html");
  res.end(html);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const browser = await chromium.launch();
const results = [];
try {
  await runLayerRegression({
    browser,
    url: `http://127.0.0.1:${port}`,
    output,
  });
  for (const theme of ["light", "dark"]) {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: 1000 },
        reducedMotion: "reduce",
      });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.goto(`http://127.0.0.1:${port}/?theme=${theme}`);
      const primary = page.locator("#primary-action");
      await primary.waitFor({ timeout: 10000 }).catch((error) => {
        throw new Error(
          `${error.message}; browser errors: ${JSON.stringify(errors)}`,
        );
      });
      const color = await primary.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      );
      assert.equal(
        color,
        theme === "dark" ? "rgb(255, 77, 148)" : "rgb(200, 19, 91)",
      );
      await page.keyboard.press("Tab");
      await primary.focus();
      const outline = await primary.evaluate((element) => ({
        color: getComputedStyle(element).outlineColor,
        width: getComputedStyle(element).outlineWidth,
        offset: getComputedStyle(element).outlineOffset,
      }));
      assert.equal(
        outline.color,
        theme === "dark" ? "rgb(255, 77, 148)" : "rgb(234, 28, 111)",
      );
      assert.equal(outline.width, "2px");
      assert.equal(outline.offset, "3px");
      assert.equal(
        await page
          .locator(".tv-spinner")
          .evaluate(
            (element) => getComputedStyle(element, "::before").animationName,
          ),
        "none",
      );
      assert.equal(
        await page
          .locator(".tv-skeleton")
          .first()
          .evaluate((element) => getComputedStyle(element).animationName),
        "none",
      );
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: join(output, `${theme}-${width}.png`),
        fullPage: true,
      });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `Overflow at ${theme}/${width}`,
      );
      await page.addScriptTag({
        content: readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"),
      });
      const axe = await page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21aa"],
            },
          })
        ).violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => n.target),
        })),
      );
      assert.deepEqual(axe, [], `Browser accessibility: ${theme}/${width}`);
      for (const [name, trigger, role] of [
        ["dialog", "Open dialog", "dialog"],
        ["popover", "Open popover", "dialog"],
        ["dropdown", "Open menu", "menu"],
        ["tooltip", "Helpful tip", "tooltip"],
        ["select", "Region", "listbox"],
        ["toast", "Show toast", null],
        ["sheet", "Open sheet →", "dialog"],
      ]) {
        if (name === "tooltip") {
          await page
            .getByRole("button", { name: trigger, exact: true })
            .hover();
          await page
            .getByRole("button", { name: trigger, exact: true })
            .focus();
        } else if (name === "select")
          await page.getByRole("combobox", { name: trigger }).click();
        else
          await page
            .getByRole("button", { name: trigger, exact: true })
            .click();
        const content = role
          ? page.getByRole(role)
          : page.getByText("Ready for your next idea", { exact: true });
        await content.waitFor();
        assert(
          await content.evaluate(
            (element) =>
              !!element.closest("body") && !element.closest("main"),
          ),
          `${name} must portal outside main`,
        );
        await page.screenshot({
          path: join(output, `${theme}-${width}-${name}.png`),
          fullPage: false,
        });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `Overflow: ${name}`,
        );
        if (name === "toast")
          await page
            .getByRole("button", { name: "Dismiss", exact: true })
            .click();
        else await page.keyboard.press("Escape");
        if (name === "tooltip")
          await page
            .getByRole("button", { name: trigger, exact: true })
            .blur();
        await content.waitFor({ state: "hidden" });
        await page.mouse.move(0, 0);
        await page.evaluate(() => new Promise(requestAnimationFrame));
      }
      assert.deepEqual(errors, [], `Console errors: ${theme}/${width}`);
      results.push({
        theme,
        width,
        color,
        outline,
        accessibility: "WCAG axe pass",
        overlays: 7,
        errors,
      });
      await page.close();
    }
  }
  writeFileSync(
    join(output, "verification.json"),
    JSON.stringify(results, null, 2) + "\n",
  );
  console.log(
    `PASS Chromium: four light/dark desktop/mobile views, 28 portal states, focus, reduced motion, axe, zero overflow/errors; ${readdirSync(output).filter((path) => path.endsWith(".png")).length} screenshots in ${output}`,
  );
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
