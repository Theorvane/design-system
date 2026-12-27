import assert from "node:assert/strict";
import { join } from "node:path";
import { writeFileSync } from "node:fs";

// Hit-test the actual center, then use Playwright's real pointer actionability
// checks. A z-index assertion alone would miss an occluding stacking context.
async function hitTest(locator, kind) {
  await locator.waitFor();
  const evidence = await locator.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const hit = document.elementFromPoint(
      rect.x + rect.width / 2,
      rect.y + rect.height / 2,
    );
    const floating = element.closest(".tv-floating, .tv-toast-viewport");
    const overlay = document.querySelector(".tv-overlay");
    const modal = document.querySelector(".tv-dialog, .tv-sheet");
    return {
      hit: hit?.className,
      clickable: !!hit && element.contains(hit),
      floatingZ: Number(getComputedStyle(floating).zIndex),
      overlayZ: Number(getComputedStyle(overlay).zIndex),
      modalZ: Number(getComputedStyle(modal).zIndex),
      bodyPortaled: !element.closest("main"),
      pointerAncestors: [
        element,
        element.parentElement,
        element.closest(".tv-toast"),
      ]
        .filter(Boolean)
        .map((node) => ({
          tag: node.tagName,
          className: node.className,
          pointerEvents: getComputedStyle(node).pointerEvents,
          style: node.getAttribute("style"),
        })),
    };
  });
  assert(evidence.bodyPortaled, `${kind} must use the default body portal`);
  assert(
    evidence.floatingZ > evidence.modalZ && evidence.modalZ > evidence.overlayZ,
    `${kind} layer order: ${JSON.stringify(evidence)}`,
  );
  assert(
    evidence.clickable,
    `${kind} center hit an occluder: ${JSON.stringify(evidence)}`,
  );
  return evidence;
}

export async function runLayerRegression({ browser, url, output }) {
  const results = [];
  for (const theme of ["light", "dark"]) {
    for (const width of [1440, 390]) {
      for (const modal of ["dialog", "alert", "sheet"]) {
        const page = await browser.newPage({
          viewport: { width, height: 1000 },
          reducedMotion: "reduce",
        });
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
        try {
          await page.goto(`${url}/?layers=1&theme=${theme}&modal=${modal}`);
          await page.locator('[data-testid="layer-controls"]').waitFor();
          const layers = await page.evaluate(() => {
            const css = getComputedStyle(document.documentElement);
            return [
              "modal-overlay",
              "modal-content",
              "floating",
              "tooltip",
              "toast",
            ].map((name) => Number(css.getPropertyValue(`--tv-layer-${name}`)));
          });
          assert(
            layers.every((value, index) => value > (layers[index - 1] ?? 0)),
            "Portal scale must be strictly ordered",
          );
          const evidence = {};
          const screenshot = (kind) =>
            page.screenshot({
              path: join(
                output,
                `layers-${theme}-${width}-${modal}-${kind}.png`,
              ),
            });
          const settle = async () => {
            await page.mouse.move(0, 0);
            await page.evaluate(() => new Promise(requestAnimationFrame));
          };

          if (theme === "light" && width === 1440 && modal === "dialog") {
            // Negative control: recreate the reviewed z=60 bug and prove that
            // both hit-testing and a real pointer click detect the occlusion.
            await page.evaluate(() =>
              document.documentElement.style.setProperty(
                "--tv-layer-floating",
                "60",
              ),
            );
            await page.getByRole("combobox", { name: "Layer choice" }).click();
            const blockedBeta = page.getByRole("option", {
              name: "Beta",
              exact: true,
            });
            await blockedBeta.waitFor();
            const occluder = await blockedBeta.evaluate((element) => {
              const rect = element.getBoundingClientRect();
              return document.elementFromPoint(
                rect.x + rect.width / 2,
                rect.y + rect.height / 2,
              )?.className;
            });
            assert.equal(
              occluder,
              "tv-overlay",
              "Original z=60 must reproduce overlay interception",
            );
            let pointerBlocked = false;
            try {
              await blockedBeta.click({ timeout: 1000 });
            } catch (error) {
              if (error.name !== "TimeoutError") throw error;
              pointerBlocked = true;
            }
            assert(
              pointerBlocked,
              "Original z=60 must block real pointer selection",
            );
            await screenshot("original-occlusion");
            evidence.negativeControl = {
              floatingZ: 60,
              occluder,
              pointerBlocked,
            };
            await page.keyboard.press("Escape");
            await page.getByRole("listbox").waitFor({ state: "hidden" });
            await page.evaluate(() =>
              document.documentElement.style.removeProperty(
                "--tv-layer-floating",
              ),
            );
            await settle();
          }

          await page.getByRole("combobox", { name: "Layer choice" }).click();
          const beta = page.getByRole("option", { name: "Beta", exact: true });
          evidence.select = await hitTest(beta, "Select option Beta");
          await screenshot("select");
          await beta.click({ timeout: 5000 });
          assert(
            (
              await page
                .getByRole("combobox", { name: "Layer choice" })
                .innerText()
            ).includes("Beta"),
          );
          assert(
            (
              await page.locator('[aria-live="polite"]').first().innerText()
            ).includes("Selected: beta"),
          );
          await page.getByRole("listbox").waitFor({ state: "hidden" });
          await settle();

          await page
            .getByRole("button", { name: "Layer popover", exact: true })
            .click();
          const applyPopover = page.getByRole("button", {
            name: "Apply popover",
            exact: true,
          });
          evidence.popover = await hitTest(applyPopover, "Popover button");
          await screenshot("popover");
          await applyPopover.click({ timeout: 5000 });
          assert(
            (
              await page.locator('[aria-live="polite"]').first().innerText()
            ).includes("Popover clicked"),
          );
          await page.keyboard.press("Escape");
          await applyPopover.waitFor({ state: "hidden" });
          await settle();

          await page
            .getByRole("button", { name: "Layer menu", exact: true })
            .click();
          const applyMenu = page.getByRole("menuitem", {
            name: "Apply menu",
            exact: true,
          });
          evidence.dropdown = await hitTest(applyMenu, "DropdownMenu item");
          await screenshot("dropdown");
          await applyMenu.click({ timeout: 5000 });
          assert(
            (
              await page.locator('[aria-live="polite"]').first().innerText()
            ).includes("Menu clicked"),
          );
          await applyMenu.waitFor({ state: "hidden" });
          await settle();

          await page
            .getByText("Layer context target", { exact: true })
            .click({ button: "right" });
          const applyContext = page.getByRole("menuitem", {
            name: "Apply context",
            exact: true,
          });
          evidence.context = await hitTest(applyContext, "ContextMenu item");
          await screenshot("context");
          await applyContext.click({ timeout: 5000 });
          assert(
            (
              await page.locator('[aria-live="polite"]').first().innerText()
            ).includes("Context clicked"),
          );
          await applyContext.waitFor({ state: "hidden" });
          await settle();

          const tooltipTrigger = page.getByRole("button", {
            name: "Layer tooltip",
            exact: true,
          });
          await tooltipTrigger.hover();
          await tooltipTrigger.focus();
          const tooltip = page.locator(".tv-tooltip");
          evidence.tooltip = await hitTest(tooltip, "Tooltip surface");
          assert(
            evidence.tooltip.floatingZ > evidence.select.floatingZ,
            "Tooltip must be above floating controls",
          );
          await screenshot("tooltip");
          await page.keyboard.press("Escape");
          await tooltipTrigger.blur();
          await tooltip.waitFor({ state: "hidden" });
          await settle();

          await page
            .getByRole("button", { name: "Layer toast", exact: true })
            .click();
          const dismissToast = page.getByRole("button", {
            name: "Dismiss layer toast",
            exact: true,
          });
          evidence.toast = await hitTest(dismissToast, "Toast action");
          assert(
            evidence.toast.floatingZ > evidence.tooltip.floatingZ,
            "Toast must be above tooltips",
          );
          await screenshot("toast");
          await dismissToast.click({ timeout: 5000 });
          assert(
            (
              await page.locator('[aria-live="polite"]').first().innerText()
            ).includes("Toast clicked"),
          );
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            "No regression viewport overflow",
          );
          assert.deepEqual(errors, [], "No regression console/page errors");
          results.push({ theme, width, modal, layers, evidence, errors });
        } finally {
          await page.close();
        }
      }
    }
  }
  writeFileSync(
    join(output, "layer-verification.json"),
    JSON.stringify(results, null, 2) + "\n",
  );
  console.log(
    `PASS nested portals: ${results.length} theme/viewport/modal configurations, ${results.length * 6} hit-tests, Select/Popover/DropdownMenu/ContextMenu/Toast real pointer actions and Tooltip above modal`,
  );
  return results;
}
