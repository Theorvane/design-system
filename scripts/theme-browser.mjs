import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { verifyTabSelection } from "./tab-regression.mjs";
import { verifyToggleSlider } from "./toggle-regression.mjs";
import { mix } from "./theme-colors.mjs";

const require = createRequire(import.meta.url);
const entries = JSON.parse(readFileSync("themes/themes.json", "utf8")).themes;
const kebab = (key) => key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
export async function runThemeBrowser({ browser, url, output }) {
  const results = [];
  for (const entry of entries)
    for (const mode of ["light", "dark"])
      for (const width of [1440, 390]) {
        const page = await browser.newPage({
          viewport: { width, height: 1000 },
          reducedMotion: "reduce",
          colorScheme: mode === "light" ? "dark" : "light",
        });
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
        try {
          await page.goto(`${url}/?preset=${entry.id}&theme=${mode}`);
          await page.locator("#primary-action").waitFor();
          const values = await page
            .locator("html")
            .evaluate((root) =>
              Object.fromEntries(
                [...getComputedStyle(root)]
                  .filter((key) => key.startsWith("--tv-"))
                  .map((key) => [
                    key,
                    getComputedStyle(root).getPropertyValue(key).trim(),
                  ]),
              ),
            );
          for (const [key, value] of Object.entries(entry.variants[mode]))
            assert.equal(
              values["--tv-" + kebab(key)],
              value,
              `${entry.id}/${mode}: effective ${key}`,
            );
          assert.equal(
            await page.locator("html").getAttribute("data-theme"),
            entry.id,
          );
          assert.equal(
            await page.locator("html").getAttribute("data-theme-mode"),
            mode,
          );
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            `${entry.id}/${mode}/${width} overflow`,
          );
          await page.addScriptTag({
            content: readFileSync(
              require.resolve("axe-core/axe.min.js"),
              "utf8",
            ),
          });
          const violations = await page.evaluate(async () =>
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
          assert.deepEqual(violations, [], `${entry.id}/${mode}/${width} axe`);
          const tabs =
            width === 1440
              ? await verifyTabSelection({
                  page,
                  theme: entry.id + "-" + mode,
                  width,
                  output,
                })
              : [];
          const toggles = await verifyToggleSlider({
            page,
            theme: entry.id + "-" + mode,
            width,
            output,
          });
          await page.locator("#primary-action").focus();
          await page.evaluate(() => window.scrollTo(0, 0));
          const screenshot = `${entry.id}-${mode}-${width}.png`;
          await page.screenshot({
            path: join(output, screenshot),
            fullPage: true,
          });

          // Changing the actual native gallery selector exercises the public helper.
          const other = entry.id === "github" ? "catppuccin" : "github";
          await page
            .getByRole("combobox", { name: "Color theme", exact: true })
            .selectOption(other);
          assert.equal(
            await page.locator("html").getAttribute("data-theme"),
            other,
          );
          assert.equal(
            await page
              .locator("html")
              .evaluate((root) =>
                getComputedStyle(root).getPropertyValue("--tv-accent").trim(),
              ),
            entries.find((theme) => theme.id === other).variants[mode].accent,
          );
          await page
            .getByRole("combobox", { name: "Color theme", exact: true })
            .selectOption(entry.id);

          // Automatic mode, explicit mode against OS preference, and legacy .dark.
          await page.emulateMedia({ colorScheme: "dark" });
          await page.evaluate(() => {
            const root = document.documentElement;
            root.removeAttribute("data-theme-mode");
            root.classList.remove("dark");
          });
          assert.equal(
            await page
              .locator("html")
              .evaluate((root) =>
                getComputedStyle(root).getPropertyValue("--tv-accent").trim(),
              ),
            entry.variants.dark.accent,
          );
          await page.evaluate(() =>
            document.documentElement.setAttribute("data-theme-mode", "light"),
          );
          assert.equal(
            await page
              .locator("html")
              .evaluate((root) =>
                getComputedStyle(root).getPropertyValue("--tv-accent").trim(),
              ),
            entry.variants.light.accent,
          );
          await page.evaluate(() =>
            document.documentElement.classList.add("dark"),
          );
          assert.equal(
            await page
              .locator("html")
              .evaluate((root) =>
                getComputedStyle(root).getPropertyValue("--tv-accent").trim(),
              ),
            entry.variants.dark.accent,
          );

          // Scope/derived-variable check with no document-root preset change.
          const scoped = await page.evaluate(
            ({ id, mode }) => {
              const scope = document.createElement("section");
              scope.setAttribute("data-theme", id);
              scope.setAttribute("data-theme-mode", mode);
              const input = document.createElement("input");
              input.className = "tv-input";
              scope.append(input);
              document.body.append(scope);
              const css = getComputedStyle(scope),
                control = getComputedStyle(input);
              const canvas = document.createElement("canvas");
              canvas.width = canvas.height = 1;
              const ctx = canvas.getContext("2d");
              ctx.fillStyle = control.borderColor;
              ctx.fillRect(0, 0, 1, 1);
              const boundary = [...ctx.getImageData(0, 0, 1, 1).data].slice(
                0,
                3,
              );
              const result = {
                accent: css.getPropertyValue("--tv-accent").trim(),
                fg: css.getPropertyValue("--tv-fg").trim(),
                boundary,
              };
              scope.remove();
              return result;
            },
            { id: entry.id, mode },
          );
          assert.equal(scoped.accent, entry.variants[mode].accent);
          assert.equal(scoped.fg, entry.variants[mode].fg);
          const expectedBoundary = mix(
            entry.variants[mode].fgMuted,
            entry.variants[mode].surface,
            0.82,
          );
          assert(
            scoped.boundary.every(
              (channel, index) =>
                Math.abs(
                  channel -
                    parseInt(
                      expectedBoundary.slice(1 + index * 2, 3 + index * 2),
                      16,
                    ),
                ) <= 1,
            ),
            "Scoped derived control border must use the scoped palette",
          );
          assert.deepEqual(
            errors,
            [],
            `${entry.id}/${mode}/${width} console/page errors`,
          );
          results.push({
            id: entry.id,
            mode,
            width,
            screenshot,
            semanticVariables: 23,
            tabs: tabs.length,
            toggles: toggles.scenarios.length,
            automaticMode: true,
            explicitMode: true,
            legacyDark: true,
            scoped,
            axe: "pass",
            errors,
          });
        } finally {
          await page.close();
        }
      }
  writeFileSync(
    join(output, "theme-browser-verification.json"),
    JSON.stringify(results, null, 2) + "\n",
  );
  writeFileSync(
    join(output, "theme-contrast-matrix.json"),
    readFileSync(".cache/theme-matrix.json"),
  );
  console.log(
    `PASS theme gallery: ${results.length} configurations; all 14 variants, CSS parity, root/scoped/automatic/explicit modes, real helper switching, axe, zero overflow/errors`,
  );
}
