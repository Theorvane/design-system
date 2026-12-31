import assert from "node:assert/strict";
import { build } from "vite";
import { chromium } from "playwright";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { runLayerRegression } from "./layer-regression.mjs";
import { verifyTabSelection } from "./tab-regression.mjs";
import { verifyToggleSlider } from "./toggle-regression.mjs";
import { runThemeBrowser } from "./theme-browser.mjs";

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
const browser = await chromium.launch({
  channel: process.env.THEORVANE_BROWSER_CHANNEL || undefined,
});
const results = [];
const tabResults = [];
const toggleResults = [];
try {
  await runThemeBrowser({ browser, url: `http://127.0.0.1:${port}`, output });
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
      const craft = await page.evaluate(() => {
        const css = (selector) =>
          getComputedStyle(document.querySelector(selector));
        return {
          buttonRadius: css("#primary-action").borderRadius,
          inputRadius: css(".tv-input").borderRadius,
          cardRadius: css(".tv-card").borderRadius,
          checkboxRadius: css(".tv-checkbox").borderRadius,
          menuTrackRadius: css(".tv-tabs-list").borderRadius,
          activeTabRadius: css('.tv-tabs-trigger[data-state="active"]')
            .borderRadius,
          shadow: css(".tv-card").boxShadow,
          sheen: css("#primary-action").backgroundImage,
          primaryShadow: css("#primary-action").boxShadow,
          staticShadows: Object.fromEntries(
            [
              ".tv-button",
              ".tv-input",
              ".tv-kbd",
              ".tv-checkbox",
              ".tv-switch",
              ".tv-switch-thumb",
              ".tv-slider-thumb",
              ".tv-tabs-list",
              ".tv-alert",
              ".tv-empty",
              ".tv-badge",
            ].map((selector) => [selector, css(selector).boxShadow]),
          ),
          foreground: css(".tv-card").color,
          activeTabColor: css('.tv-tabs-trigger[data-state="active"]').color,
          muted: css(".tv-description").color,
          alertBody: css(".tv-alert").color,
          primaryCount: document.querySelectorAll("main .tv-button--primary")
            .length,
          decorativeStripe: !!document.querySelector(".palette-strip"),
        };
      });
      assert.deepEqual(
        [
          craft.buttonRadius,
          craft.inputRadius,
          craft.cardRadius,
          craft.checkboxRadius,
          craft.menuTrackRadius,
          craft.activeTabRadius,
        ],
        ["12px", "12px", "18px", "6px", "12px", "9px"],
      );
      assert.equal(craft.shadow, "none");
      assert.equal(craft.sheen, "none");
      assert.equal(craft.primaryShadow, "none");
      assert(
        Object.values(craft.staticShadows).every((shadow) => shadow === "none"),
      );
      assert.equal(craft.activeTabColor, craft.foreground);
      assert.equal(craft.alertBody, craft.muted);
      assert.equal(
        craft.primaryCount,
        1,
        "One clear primary action in the base gallery",
      );
      assert.equal(craft.decorativeStripe, false);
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
      tabResults.push(
        ...(await verifyTabSelection({ page, theme, width, output })),
      );
      const toggleResult = await verifyToggleSlider({
        page,
        theme,
        width,
        output,
      });
      toggleResults.push({ theme, width, ...toggleResult });
      await primary.focus();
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
        if (["popover", "dropdown", "tooltip", "select"].includes(name)) {
          const glass = await page
            .locator(".tv-floating")
            .evaluate((element) => {
              const css = getComputedStyle(element);
              return {
                radius: css.borderRadius,
                blur: css.backdropFilter,
                background: css.backgroundColor,
              };
            });
          assert.equal(glass.radius, "14px");
          assert.equal(glass.blur, "blur(3px)");
          assert.match(glass.background, /0\.98/);
        }
        if (name === "dialog") {
          assert.equal(
            await content.evaluate(
              (element) => getComputedStyle(element).borderRadius,
            ),
            "22px",
          );
          assert.equal(
            await page
              .locator(".tv-overlay")
              .evaluate((element) => getComputedStyle(element).backdropFilter),
            "blur(3px)",
          );
        }
        if (name === "toast") {
          assert.equal(
            await page
              .locator(".tv-toast")
              .evaluate((element) => getComputedStyle(element).borderRadius),
            "22px",
          );
        }
        assert(
          await content.evaluate(
            (element) => !!element.closest("body") && !element.closest("main"),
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
          await page.getByRole("button", { name: trigger, exact: true }).blur();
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
        craft,
        toggles: toggleResult.scenarios.length,
        accessibility: "WCAG axe pass",
        overlays: 7,
        errors,
      });
      await page.close();
    }
  }
  // Probe the tactile state with motion enabled, then the same held pointer
  // under reduced motion. This catches specificity regressions in the override.
  const motionPage = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "no-preference",
  });
  try {
    await motionPage.goto(`http://127.0.0.1:${port}/?theme=light`);
    const button = motionPage.locator("#primary-action");
    await button.waitFor();
    const motion = await button.evaluate((element) => ({
      duration: getComputedStyle(element).transitionDuration,
      easing: getComputedStyle(element).transitionTimingFunction,
    }));
    assert(
      motion.duration.split(",").every((value) => value.trim() === "0.15s"),
    );
    assert(motion.easing.includes("cubic-bezier(0.22, 1, 0.36, 1)"));
    const toggleMotion = await motionPage
      .locator(".tv-toggle")
      .first()
      .evaluate((element) => {
        const css = getComputedStyle(element);
        return {
          duration: css.transitionDuration,
          shadow: css.boxShadow,
          weight: css.fontWeight,
        };
      });
    assert(
      toggleMotion.duration
        .split(",")
        .every((value) => parseFloat(value) === 0.15),
    );
    assert.match(toggleMotion.shadow, /inset/);
    assert.match(toggleMotion.shadow, /2px/);
    assert.equal(toggleMotion.weight, "600");
    await button.hover();
    await motionPage.mouse.down();
    await motionPage.waitForFunction(
      () =>
        Math.abs(
          new DOMMatrix(
            getComputedStyle(document.querySelector("#primary-action"))
              .transform,
          ).a - 0.98,
        ) < 0.00001,
    );
    const activeTransform = await button.evaluate(
      (element) => getComputedStyle(element).transform,
    );
    await motionPage.emulateMedia({ reducedMotion: "reduce" });
    await motionPage.waitForFunction(
      () =>
        getComputedStyle(document.querySelector("#primary-action"))
          .transform === "none",
    );
    assert.equal(
      await motionPage
        .locator(".tv-skeleton")
        .first()
        .evaluate((element) => getComputedStyle(element).animationName),
      "none",
    );
    assert.equal(
      await motionPage
        .locator(".tv-toggle")
        .first()
        .evaluate((element) => getComputedStyle(element).transitionDuration),
      "0s",
    );
    await motionPage.emulateMedia({ forcedColors: "active" });
    const forcedToggle = await motionPage
      .locator(".tv-toggle[data-state='on']")
      .first()
      .evaluate((element) => {
        const css = getComputedStyle(element);
        return {
          outlineStyle: css.outlineStyle,
          outlineWidth: css.outlineWidth,
          boxShadow: css.boxShadow,
        };
      });
    assert.equal(forcedToggle.outlineStyle, "solid");
    assert.equal(forcedToggle.outlineWidth, "2px");
    assert.equal(forcedToggle.boxShadow, "none");
    await motionPage.mouse.up();
    writeFileSync(
      join(output, "motion-verification.json"),
      JSON.stringify(
        {
          ...motion,
          toggleMotion,
          forcedToggle,
          activeTransform,
          reducedMotionTransform: "none",
          reducedMotionShimmer: "none",
          reducedMotionToggleTransition: "0s",
        },
        null,
        2,
      ) + "\n",
    );
    console.log(
      "PASS 150ms easing, active scale(0.98), toggle motion, and reduced-motion active/shimmer/toggle overrides",
    );
  } finally {
    await motionPage.close();
  }
  writeFileSync(
    join(output, "verification.json"),
    JSON.stringify(results, null, 2) + "\n",
  );
  writeFileSync(
    join(output, "tabs-verification.json"),
    JSON.stringify(tabResults, null, 2) + "\n",
  );
  writeFileSync(
    join(output, "toggles-verification.json"),
    JSON.stringify(toggleResults, null, 2) + "\n",
  );
  console.log(
    `PASS Chromium: four light/dark desktop/mobile views, ${toggleResults.length} Toggle/ToggleGroup/Slider states, 28 portal states, focus, reduced motion, axe, zero overflow/errors; ${readdirSync(output).filter((path) => path.endsWith(".png")).length} screenshots in ${output}`,
  );
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
