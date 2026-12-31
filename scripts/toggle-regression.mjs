import assert from "node:assert/strict";
import { join } from "node:path";

const measureControl = (locator) =>
  locator.evaluate((element) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d");
    const rgba = (value) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data];
    };
    const rgb = (value) => rgba(value).slice(0, 3);
    const layers = [];
    for (let node = element; node; node = node.parentElement)
      layers.push(rgba(getComputedStyle(node).backgroundColor));
    let background = [255, 255, 255];
    for (const [r, g, b, a] of layers.reverse()) {
      if (!a) continue;
      const alpha = a / 255;
      background = [r, g, b].map((channel, index) =>
        Math.round(channel * alpha + background[index] * (1 - alpha)),
      );
    }
    const luminance = (color) => {
      const channels = color
        .slice(0, 3)
        .map((value) => value / 255)
        .map((value) =>
          value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
        );
      return (
        channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
      );
    };
    const contrast = (a, b) =>
      (Math.max(luminance(a), luminance(b)) + 0.05) /
      (Math.min(luminance(a), luminance(b)) + 0.05);
    const css = getComputedStyle(element);
    const root = getComputedStyle(document.documentElement);
    const foreground = rgb(css.color);
    const accentMark = rgb(root.getPropertyValue("--tv-accent-mark").trim());
    const ring = rgb(root.getPropertyValue("--tv-ring").trim());
    const shadowColor = css.boxShadow.match(
      /rgba?\([^)]*\)|#[0-9a-f]{6}/i,
    )?.[0];
    const outlineColor = rgb(css.outlineColor);
    return {
      state: element.getAttribute("data-state"),
      pressed: element.getAttribute("aria-pressed"),
      checked: element.getAttribute("aria-checked"),
      disabled: element.disabled,
      dataDisabled: element.hasAttribute("data-disabled"),
      weight: Number(css.fontWeight),
      backgroundImage: css.backgroundImage,
      boxShadow: css.boxShadow,
      shadowColorRgb: shadowColor ? rgb(shadowColor) : null,
      accentMark,
      ring,
      backgroundRgb: background,
      textContrast: contrast(foreground, background),
      markContrast: contrast(accentMark, background),
      opacity: Number(css.opacity),
      cursor: css.cursor,
      outlineColorRgb: outlineColor,
      outlineWidth: css.outlineWidth,
      outlineOffset: css.outlineOffset,
      outlineStyle: css.outlineStyle,
      zIndex: css.zIndex,
      transitionDuration: css.transitionDuration,
      focusVisible: element.matches(":focus-visible"),
    };
  });

const sameColor = (actual, expected) =>
  actual.length === 3 &&
  expected.length === 3 &&
  actual.every((value, index) => value === expected[index]);

const waitForAttribute = (locator, name, expected) =>
  locator.evaluate(
    (element, args) =>
      new Promise((resolve, reject) => {
        const started = performance.now();
        const check = () => {
          if (element.getAttribute(args.name) === args.expected)
            return resolve(true);
          if (performance.now() - started > 2000)
            return reject(
              new Error(
                `${args.name} expected ${args.expected}, got ${element.getAttribute(args.name)}`,
              ),
            );
          setTimeout(check, 10);
        };
        check();
      }),
    { name, expected },
  );

const assertReducedMotion = (control, label) => {
  assert(
    control.transitionDuration
      .split(",")
      .every((value) => value.trim() === "0s"),
    `${label}: reduced motion must remove transitions (${control.transitionDuration})`,
  );
};

export async function verifyToggleSlider({ page, theme, width, output }) {
  const toggle = page.getByRole("button", {
    name: "Pin preview",
    exact: true,
  });
  const disabledToggle = page.getByRole("button", {
    name: "Unavailable",
    exact: true,
  });
  const group = page.getByRole("toolbar", {
    name: "Preview channels",
    exact: true,
  });
  const video = group.getByRole("button", { name: "Video", exact: true });
  const audio = group.getByRole("button", { name: "Audio", exact: true });
  const captions = group.getByRole("button", {
    name: "Captions",
    exact: true,
  });
  const volume = page.getByRole("slider", {
    name: "Preview volume",
    exact: true,
  });
  const rangeStart = page.getByRole("slider", {
    name: "Export range 1",
    exact: true,
  });
  const rangeEnd = page.getByRole("slider", {
    name: "Export range 2",
    exact: true,
  });
  const label = `${theme}/${width}`;
  const scenarios = [];
  const screenshot = `toggles-${theme}-${width}.png`;
  if (output)
    await page
      .locator(".component-grid .tv-card")
      .nth(1)
      .screenshot({ path: join(output, screenshot) });

  // Pressed standalone and selected group states: flat neutral wash, inset
  // 2px accent mark, persistent weight/shape, AA text, non-text mark contrast.
  const selectedToggle = await measureControl(toggle);
  assert.equal(selectedToggle.state, "on");
  assert.equal(selectedToggle.pressed, "true");
  assert.equal(selectedToggle.weight, 600);
  assert.equal(selectedToggle.backgroundImage, "none");
  assert.match(selectedToggle.boxShadow, /inset/);
  assert.match(selectedToggle.boxShadow, /2px/);
  assert(
    sameColor(selectedToggle.shadowColorRgb, selectedToggle.accentMark),
    `${label}: toggle inset mark must use --tv-accent-mark`,
  );
  assert(selectedToggle.textContrast >= 4.5, `${label}: toggle text AA`);
  assert(selectedToggle.markContrast >= 3, `${label}: toggle mark contrast`);
  assertReducedMotion(selectedToggle, `${label}: toggle`);
  const videoOff = await measureControl(video);
  const audioOn = await measureControl(audio);
  assert.equal(videoOff.state, "off");
  assert.equal(videoOff.pressed, "false");
  assert.equal(videoOff.weight, 500);
  assert.equal(videoOff.boxShadow, "none");
  assert.equal(videoOff.backgroundImage, "none");
  assert(videoOff.textContrast >= 4.5, `${label}: inactive item text AA`);
  assert.equal(audioOn.state, "on");
  assert.equal(audioOn.pressed, "true");
  assert.equal(audioOn.weight, 600);
  assert.match(audioOn.boxShadow, /inset/);
  assert.match(audioOn.boxShadow, /2px/);
  assert(
    sameColor(audioOn.shadowColorRgb, audioOn.accentMark),
    `${label}: group inset mark must use --tv-accent-mark`,
  );
  assert(audioOn.textContrast >= 4.5, `${label}: selected item text AA`);
  assert(audioOn.markContrast >= 3, `${label}: selected item mark contrast`);
  assert.notDeepEqual(selectedToggle.backgroundRgb, selectedToggle.accentMark);
  scenarios.push("pressed-states");

  // Keyboard focus rings sit outside the controls and are not clipped.
  await page.keyboard.press("Tab");
  await toggle.focus();
  const focusedToggle = await measureControl(toggle);
  assert(focusedToggle.focusVisible, `${label}: toggle focus-visible`);
  assert.equal(focusedToggle.outlineStyle, "solid");
  assert.equal(focusedToggle.outlineWidth, "2px");
  assert.equal(focusedToggle.outlineOffset, "3px");
  assert(
    sameColor(focusedToggle.outlineColorRgb, focusedToggle.ring),
    `${label}: toggle focus ring must use --tv-ring`,
  );
  await page.keyboard.press("Tab");
  await video.focus();
  const focusedItem = await measureControl(video);
  assert(focusedItem.focusVisible, `${label}: item focus-visible`);
  assert.equal(focusedItem.outlineWidth, "2px");
  assert.equal(focusedItem.outlineOffset, "3px");
  assert.equal(focusedItem.zIndex, "1");
  assert(
    sameColor(focusedItem.outlineColorRgb, focusedItem.ring),
    `${label}: item focus ring must use --tv-ring`,
  );
  assert.equal(
    await group.evaluate((element) => getComputedStyle(element).overflow),
    "visible",
    `${label}: group must not clip focus outlines`,
  );
  scenarios.push("focus-ring");

  // Pointer and keyboard activation, multiple selection and disabled states.
  await toggle.click();
  const toggleOff = await measureControl(toggle);
  assert.equal(toggleOff.state, "off");
  assert.equal(toggleOff.pressed, "false");
  assert.equal(toggleOff.weight, 500);
  assert.equal(toggleOff.boxShadow, "none");
  assert(toggleOff.textContrast >= 4.5);
  await toggle.focus();
  await page.keyboard.press("Space");
  assert.equal((await measureControl(toggle)).state, "on");
  await page.keyboard.press("Enter");
  assert.equal((await measureControl(toggle)).state, "off");
  await page.keyboard.press("Space");
  assert.equal((await measureControl(toggle)).state, "on");

  await video.click();
  assert.equal((await measureControl(video)).state, "on");
  assert.equal((await measureControl(audio)).state, "on");
  await audio.click();
  assert.equal((await measureControl(audio)).state, "off");
  await audio.click();
  assert.equal((await measureControl(audio)).state, "on");

  await video.click();
  assert.equal((await measureControl(video)).state, "off");
  await video.focus();
  await page.keyboard.press("Space");
  assert.equal((await measureControl(video)).state, "on");
  await page.keyboard.press("Enter");
  assert.equal((await measureControl(video)).state, "off");
  await page.keyboard.press("ArrowLeft");
  await page.waitForFunction(
    () => document.activeElement?.textContent?.trim() === "Audio",
    null,
    { polling: 25, timeout: 2000 },
  );
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(
    () => document.activeElement?.textContent?.trim() === "Video",
    null,
    { polling: 25, timeout: 2000 },
  );

  const disabledItem = await measureControl(captions);
  assert(disabledItem.disabled);
  assert(disabledItem.dataDisabled);
  assert.equal(disabledItem.state, "off");
  assert(Math.abs(disabledItem.opacity - 0.55) < 0.02);
  assert.equal(disabledItem.cursor, "not-allowed");
  await captions.evaluate((element) => element.click());
  assert.equal((await measureControl(captions)).state, "off");
  const disabledButton = await measureControl(disabledToggle);
  assert(disabledButton.disabled);
  assert(disabledButton.dataDisabled);
  assert.equal(disabledButton.pressed, "false");
  assert(Math.abs(disabledButton.opacity - 0.55) < 0.02);
  assert.equal(disabledButton.cursor, "not-allowed");
  await disabledToggle.evaluate((element) => element.click());
  assert.equal((await measureControl(disabledToggle)).pressed, "false");
  scenarios.push("pointer-keyboard-disabled");

  // TooltipTrigger asChild overwrites data-state with tooltip open state, but
  // aria-pressed/aria-checked and pressed visual styling must remain intact.
  const tooltipToggle = page.getByRole("button", {
    name: "Pin note",
    exact: true,
  });
  const tooltipView = page.getByRole("radiogroup", {
    name: "Tooltip view",
    exact: true,
  });
  const tooltipCards = tooltipView.getByRole("radio", {
    name: "Cards",
    exact: true,
  });
  const tooltipRows = tooltipView.getByRole("radio", {
    name: "Rows",
    exact: true,
  });
  const tooltipFilters = page.getByRole("toolbar", {
    name: "Tooltip filters",
    exact: true,
  });
  const tooltipActive = tooltipFilters.getByRole("button", {
    name: "Active",
    exact: true,
  });
  const tooltipArchived = tooltipFilters.getByRole("button", {
    name: "Archived",
    exact: true,
  });
  for (const [name, locator, pressedAttribute] of [
    ["Pin note", tooltipToggle, "pressed"],
    ["Cards", tooltipCards, "checked"],
    ["Active", tooltipActive, "pressed"],
  ]) {
    const control = await measureControl(locator);
    assert.equal(
      control.state,
      "closed",
      `${label}: ${name} closed tooltip data-state`,
    );
    assert.equal(
      pressedAttribute === "pressed" ? control.pressed : control.checked,
      "true",
      `${label}: ${name} must retain its pressed ARIA attribute`,
    );
    assert.equal(
      pressedAttribute === "pressed" ? control.checked : control.pressed,
      null,
      `${label}: ${name} must keep its single pressed attribute`,
    );
    assert.equal(control.weight, 600);
    assert.equal(control.backgroundImage, "none");
    assert.match(control.boxShadow, /inset/);
    assert.match(control.boxShadow, /2px/);
    assert(
      sameColor(control.shadowColorRgb, control.accentMark),
      `${label}: ${name} tooltip-wrapped inset mark must use --tv-accent-mark`,
    );
    assert(control.textContrast >= 4.5, `${label}: ${name} text AA`);
    assert(control.markContrast >= 3, `${label}: ${name} mark contrast`);
    assert.notDeepEqual(control.backgroundRgb, control.accentMark);
  }
  for (const [name, locator, pressedAttribute] of [
    ["Rows", tooltipRows, "checked"],
    ["Archived", tooltipArchived, "pressed"],
  ]) {
    const control = await measureControl(locator);
    assert.equal(
      control.state,
      "closed",
      `${label}: ${name} closed tooltip data-state`,
    );
    assert.equal(
      pressedAttribute === "pressed" ? control.pressed : control.checked,
      "false",
      `${label}: ${name} must remain unpressed`,
    );
    assert.equal(control.weight, 500);
    assert.equal(control.boxShadow, "none");
    assert.equal(control.backgroundImage, "none");
    assert(control.textContrast >= 4.5, `${label}: ${name} inactive text AA`);
  }
  for (const [name, locator, tip, pressedAttribute] of [
    ["Pin note", tooltipToggle, "Keep this note pinned", "pressed"],
    ["Cards", tooltipCards, "Card view help", "checked"],
    ["Active", tooltipActive, "Show active items", "pressed"],
  ]) {
    await page.mouse.move(0, 0);
    await locator.hover();
    await page.getByText(tip, { exact: true }).waitFor({ state: "visible" });
    const control = await measureControl(locator);
    assert.match(
      control.state,
      /open/,
      `${label}: ${name} open tooltip data-state`,
    );
    assert.equal(
      pressedAttribute === "pressed" ? control.pressed : control.checked,
      "true",
      `${label}: ${name} must retain pressed ARIA while tooltip is open`,
    );
    assert.equal(control.weight, 600);
    assert.equal(control.backgroundImage, "none");
    assert.match(control.boxShadow, /inset/);
    assert.match(control.boxShadow, /2px/);
    assert(
      sameColor(control.shadowColorRgb, control.accentMark),
      `${label}: ${name} open tooltip inset mark must use --tv-accent-mark`,
    );
    assert(control.textContrast >= 4.5, `${label}: ${name} open tooltip text AA`);
    assert(
      control.markContrast >= 3,
      `${label}: ${name} open tooltip mark contrast`,
    );
    await page.mouse.move(0, 0);
    await locator.evaluate((element) => element.blur());
    await page.keyboard.press("Escape");
    await page.getByText(tip, { exact: true }).waitFor({ state: "hidden" });
  }
  scenarios.push("tooltip-pressed");

  // Slider value text follows keyboard and pointer updates on actual thumbs.
  assert.equal(await volume.getAttribute("aria-valuenow"), "65");
  assert.equal(await volume.getAttribute("aria-valuetext"), "65%");
  await page.keyboard.press("Tab");
  await volume.focus();
  await page.keyboard.press("ArrowRight");
  await waitForAttribute(volume, "aria-valuetext", "66%");
  assert.equal(await volume.getAttribute("aria-valuenow"), "66");
  await page.keyboard.press("ArrowLeft");
  await waitForAttribute(volume, "aria-valuetext", "65%");
  assert.equal(await volume.getAttribute("aria-valuenow"), "65");
  await page.keyboard.press("End");
  await waitForAttribute(volume, "aria-valuetext", "100%");
  assert.equal(await volume.getAttribute("aria-valuenow"), "100");
  await page.keyboard.press("Home");
  await waitForAttribute(volume, "aria-valuetext", "0%");
  assert.equal(await volume.getAttribute("aria-valuenow"), "0");
  assertReducedMotion(await measureControl(volume), `${label}: slider thumb`);
  const track = page.locator('[data-testid="volume-slider"] .tv-slider-track');
  const box = await track.boundingBox();
  assert(box && box.width > 0, `${label}: slider track must be measurable`);
  await page.mouse.click(box.x + box.width * 0.4, box.y + box.height / 2);
  const seeked = await volume.evaluate(
    (element) =>
      new Promise((resolve, reject) => {
        const started = performance.now();
        const check = () => {
          const value = Number(element.getAttribute("aria-valuenow"));
          if (value > 0) return resolve(value);
          if (performance.now() - started > 2000)
            return reject(new Error("Pointer seek did not update the slider"));
          setTimeout(check, 10);
        };
        check();
      }),
  );
  assert(
    Math.abs(seeked - 40) <= 3,
    `${label}: pointer seek should land near 40, got ${seeked}`,
  );
  await waitForAttribute(volume, "aria-valuetext", `${seeked}%`);

  assert.equal(await rangeStart.getAttribute("aria-valuetext"), "Start 20%");
  assert.equal(await rangeEnd.getAttribute("aria-valuetext"), "End 70%");
  await rangeEnd.focus();
  await page.keyboard.press("ArrowRight");
  await waitForAttribute(rangeEnd, "aria-valuetext", "End 71%");
  assert.equal(await rangeEnd.getAttribute("aria-valuenow"), "71");
  assert.equal(await rangeStart.getAttribute("aria-valuetext"), "Start 20%");
  scenarios.push("slider-seek-range");

  // 200% page zoom: new controls stay inside their card and the viewport.
  // Desktop zoom also keeps the entire showcase reflowable without overflow.
  const zoom = await page.evaluate(async () => {
    const root = document.documentElement;
    root.style.zoom = "2";
    await new Promise(requestAnimationFrame);
    const overflow =
      document.documentElement.scrollWidth > window.innerWidth;
    const card = document.querySelectorAll(".component-grid .tv-card")[1];
    const controls = [
      ...card.querySelectorAll(
        ".tv-toggle, .tv-toggle-group, .tv-toggle-group-item, .tv-slider",
      ),
    ];
    const controlOverflow =
      card.scrollWidth > card.clientWidth + 1 ||
      controls.some((element) => {
        const rect = element.getBoundingClientRect();
        return rect.left < -1 || rect.right > window.innerWidth + 1;
      });
    root.style.zoom = "";
    return { overflow, controlOverflow };
  });
  assert(!zoom.controlOverflow, `${label}: 200% zoom control overflow`);
  if (width >= 720)
    assert(!zoom.overflow, `${label}: 200% zoom must not overflow`);
  scenarios.push("zoom-200");

  await page.evaluate(() => new Promise(requestAnimationFrame));
  return { scenarios, screenshot };
}
