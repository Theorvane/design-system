import { THEMES } from "./theme-catalog.js";
export { THEMES };
export type ThemeId = (typeof THEMES)[number]["id"];
export type ThemeMode = "light" | "dark";
export type ThemeTarget = Pick<Element, "setAttribute" | "classList">;

/** No global document/window access: safe to import/call with null during SSR.
 * Set the theme on documentElement for body portals; nested scopes are supported.
 */
export function applyTheme(
  target: ThemeTarget | null | undefined,
  id: ThemeId,
  mode: ThemeMode,
): boolean {
  if (
    !THEMES.some((theme) => theme.id === id) ||
    !["light", "dark"].includes(mode)
  )
    throw new RangeError("Unknown theme or mode");
  if (!target) return false;
  target.setAttribute("data-theme", id);
  target.setAttribute("data-theme-mode", mode);
  target.classList.toggle("dark", mode === "dark");
  return true;
}
