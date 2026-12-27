import { describe, it, expect } from "vitest";
import { THEMES, applyTheme } from "../src/themes.js";
import type { ThemeId, ThemeMode } from "../src/themes.js";

describe("theme contract", () => {
  it("has seven typed theme identities with two complete modes", () => {
    expect(THEMES.map((theme) => theme.id)).toEqual([
      "theorvane",
      "catppuccin",
      "tokyo-night",
      "nord",
      "github",
      "gruvbox",
      "solarized",
    ]);
    for (const theme of THEMES) {
      expect(theme.modes).toEqual(["light", "dark"]);
      expect(theme.swatches.light).toHaveLength(3);
      expect(theme.swatches.dark).toHaveLength(3);
    }
  });
  it("is safe with no DOM target and validates before mutation", () => {
    expect(applyTheme(undefined, "theorvane", "light")).toBe(false);
    expect(applyTheme(null, "github", "dark")).toBe(false);
    const target = document.createElement("div");
    expect(() => applyTheme(target, "invalid" as ThemeId, "light")).toThrow(
      RangeError,
    );
    expect(() => applyTheme(target, "github", "invalid" as ThemeMode)).toThrow(
      RangeError,
    );
    expect(target.attributes).toHaveLength(0);
  });
  it("switches only the target while preserving unrelated classes", () => {
    const target = document.createElement("div");
    target.className = "application";
    expect(applyTheme(target, "catppuccin", "dark")).toBe(true);
    expect(target.dataset.theme).toBe("catppuccin");
    expect(target.dataset.themeMode).toBe("dark");
    expect(target.classList.contains("dark")).toBe(true);
    applyTheme(target, "theorvane", "light");
    expect(target.dataset.theme).toBe("theorvane");
    expect(target.dataset.themeMode).toBe("light");
    expect(target.className).toBe("application");
  });
});
