import assert from "node:assert/strict";
import { join } from "node:path";

/** Measure selection only after real Tab keys leave the entire Tabs root. */
export async function verifyTabSelection({ page, theme, width, output }) {
  const results = [];
  for (const name of ["Settings", "Activity", "Overview"]) {
    await page.getByRole("tab", { name, exact: true }).click();
    for (let attempt = 0; attempt < 6; attempt++) {
      await page.keyboard.press("Tab");
      if (
        await page
          .locator(".tv-tabs-list")
          .evaluate(
            (track) => !track.parentElement.contains(document.activeElement),
          )
      )
        break;
    }
    const measurement = await page
      .locator(".tv-tabs-list")
      .evaluate((track) => {
        const active = track.querySelector('[data-state="active"]');
        const inactive = [...track.querySelectorAll('[data-state="inactive"]')];
        const a = getComputedStyle(active);
        const t = getComputedStyle(track);
        const indicator = getComputedStyle(active, "::after");
        const color = (value) => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 1;
          const context = canvas.getContext("2d");
          context.fillStyle = value;
          context.fillRect(0, 0, 1, 1);
          const rgba = [...context.getImageData(0, 0, 1, 1).data];
          return {
            rgba,
            hex:
              "#" +
              rgba
                .slice(0, 3)
                .map((c) => c.toString(16).padStart(2, "0"))
                .join("")
                .toUpperCase(),
          };
        };
        const luminance = (hex) => {
          const c = [1, 3, 5]
            .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
            .map((v) =>
              v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
            );
          return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
        };
        const ratio = (left, right) =>
          (Math.max(luminance(left), luminance(right)) + 0.05) /
          (Math.min(luminance(left), luminance(right)) + 0.05);
        const fill = color(a.backgroundColor),
          trackFill = color(t.backgroundColor),
          border = color(a.borderBottomColor),
          ink = color(indicator.backgroundColor),
          foreground = color(a.color);
        const selected = {
          background: fill.hex,
          border: border.hex,
          indicator: ink.hex,
          foreground: foreground.hex,
          backgroundTrackContrast: ratio(fill.hex, trackFill.hex),
          borderTrackContrast: ratio(border.hex, trackFill.hex),
          borderFillContrast: ratio(border.hex, fill.hex),
          indicatorTrackContrast: ratio(ink.hex, trackFill.hex),
          indicatorFillContrast: ratio(ink.hex, fill.hex),
          textContrast: ratio(foreground.hex, fill.hex),
          weight: Number(a.fontWeight),
          shadow: a.boxShadow,
          gradient: a.backgroundImage,
          radius: a.borderRadius,
        };
        return {
          focusOutside: !track.parentElement.contains(document.activeElement),
          focusTarget: {
            tag: document.activeElement.tagName,
            role: document.activeElement.getAttribute("role"),
            text: document.activeElement.textContent,
          },
          activeHasFocus: active.matches(":focus"),
          selectedState: active.getAttribute("aria-selected"),
          track: trackFill.hex,
          selected,
          indicatorShape: {
            content: indicator.content,
            display: indicator.display,
            width: parseFloat(indicator.width),
            height: parseFloat(indicator.height),
            opacity: Number(indicator.opacity),
            alpha: ink.rgba[3],
          },
          inactive: inactive.map((element) => {
            const css = getComputedStyle(element),
              fg = color(css.color),
              bg = color(css.backgroundColor);
            const actualFill = bg.rgba[3] === 0 ? trackFill.hex : bg.hex;
            return {
              foreground: fg.hex,
              weight: Number(css.fontWeight),
              textContrast: ratio(fg.hex, actualFill),
              background: actualFill,
            };
          }),
        };
      });
    assert(
      measurement.focusOutside && !measurement.activeHasFocus,
      "Selection must be tested after focus leaves the tabs",
    );
    assert.equal(measurement.selectedState, "true");
    const active = measurement.selected;
    for (const key of [
      "borderTrackContrast",
      "borderFillContrast",
      "indicatorTrackContrast",
      "indicatorFillContrast",
    ])
      assert(active[key] >= 3, `${theme}/${width}/${name}: ${key} below 3:1`);
    assert(active.textContrast >= 4.5);
    assert.equal(active.weight, 600);
    assert.equal(active.shadow, "none");
    assert.equal(active.gradient, "none");
    assert.equal(active.radius, "9px");
    const shape = measurement.indicatorShape;
    assert(
      shape.content !== "none" &&
        shape.display !== "none" &&
        shape.width >= 16 &&
        shape.height >= 2 &&
        shape.opacity === 1 &&
        shape.alpha === 255,
      "Persistent indicator must have visible geometry",
    );
    for (const inactive of measurement.inactive) {
      assert.equal(inactive.weight, 400);
      assert(
        inactive.textContrast >= 4.5,
        "Muted inactive text must remain AA",
      );
      assert.notEqual(inactive.foreground, active.foreground);
      assert(
        active.textContrast > inactive.textContrast + 1,
        "Selected text needs a meaningful contrast delta",
      );
    }
    assert.equal(
      active.indicator,
      active.foreground,
      "Indicator is neutral ink, not magenta",
    );
    const screenshot = `tabs-${theme}-${width}-${name.toLowerCase()}.png`;
    await page
      .locator(".tv-tabs-list")
      .screenshot({ path: join(output, screenshot) });
    results.push({ theme, width, name, screenshot, ...measurement });
  }
  console.log(
    `PASS persistent tabs ${theme}/${width}: border ${results[0].selected.borderTrackContrast.toFixed(2)}:1, indicator ${results[0].selected.indicatorTrackContrast.toFixed(2)}:1 against track after blur`,
  );
  return results;
}
