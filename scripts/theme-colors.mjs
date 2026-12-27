export const mix = (a, b, alpha) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(
        parseInt(a.slice(i, i + 2), 16) * alpha +
          parseInt(b.slice(i, i + 2), 16) * (1 - alpha),
      )
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase();
export const luminance = (h) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
};
export const contrast = (a, b) =>
  (Math.max(luminance(a), luminance(b)) + 0.05) /
  (Math.min(luminance(a), luminance(b)) + 0.05);
export function readable(color, backgrounds, dark, threshold = 4.8) {
  for (let step = 0; step <= 100; step++) {
    const candidate = mix(dark ? "#FFFFFF" : "#000000", color, step / 100);
    if (backgrounds.every((bg) => contrast(candidate, bg) >= threshold))
      return candidate;
  }
  throw new Error(`Cannot tune ${color} for ${backgrounds}`);
}
