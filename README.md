# Theorvane Signal Magenta/Pink

Shared Signal Magenta / Pink and Obsidian tokens for Graphstead, IAMRouter, and OpenScene. Version **2.0.0** switches from v1 Signal Orange to the Theorvane-matched Signal Magenta/Pink palette (`#FF4D94` / `#EA1C6F` / `#C8135B`) and separates brand marks from accessible interface text.

The canonical JSON follows the [DTCG Format and Color Modules 2025.10](https://www.designtokens.org/tr/2025.10/format/) published by the W3C Design Tokens Community Group. Colors use sRGB objects; product mappings and package metadata live in `$extensions`. The package version is 2.0.0; the format specification is 2025.10, a Community Group report rather than a W3C Recommendation.

## Palette and accessibility

| Role | Light | Dark |
| --- | --- | --- |
| Canvas | `#FAFAFA` | `#111114` |
| Surface / elevated | `#FFFFFF` / `#F4F4F6` | `#18181C` / `#1E1F25` |
| Body / muted text | `#141416` / `#5A5C66` | `#F4F4F6` / `#9A9CA6` |
| Accent / hover | `#C8135B` / `#B00F50` | `#FF4D94` / `#FF6EA8` |
| Accent foreground | `#FFFFFF` | `#141416` |
| Mark / ring | `#EA1C6F` | `#FF4D94` |
| Soft accent / foreground | `#FFF0F6` / `#B00F50` | `#2A121D` / `#FF8AB8` |

Verified WCAG 2.1 AA normal-text contrast (threshold **4.5:1**, assertions use unrounded ratios):

| Foreground | Background | Ratio |
| --- | --- | ---: |
| `#FFFFFF` | `#C8135B` | 5.68:1 |
| `#B00F50` | `#FFF0F6` | 6.29:1 |
| `#141416` | `#FF4D94` | 5.91:1 |
| `#FF8AB8` | `#2A121D` | 7.96:1 |
| `#157038` | `#EEFBF3` | 5.79:1 |
| `#9A4A06` | `#FEF6E7` | 5.83:1 |
| `#B91C1C` | `#FEF2F2` | 5.91:1 |
| `#1D4ED8` | `#EFF6FF` | 6.16:1 |
| Light body `#141416` | Elevated `#F4F4F6` | 16.75:1 |
| Light muted `#5A5C66` | Elevated `#F4F4F6` | 6.05:1 |
| Dark body `#F4F4F6` | Elevated `#1E1F25` | 14.96:1 |
| Dark muted `#9A9CA6` | Elevated `#1E1F25` | 6.01:1 |

`npm test` checks 70 contrast pairs: body, muted, accent, hover, and status text against all three theme surfaces; button foreground against accent and hover; soft-accent foreground against its surface; and every status foreground against its paired soft surface. Light mark pink `#EA1C6F` on white is 4.29:1: suitable for large text at the AA 3:1 threshold, not normal-size AA text. Use `#C8135B` for normal-size light-theme text. Decorative marks, borders, and focus indicators are not normal-text pairs; their presence here does not certify a complete application's accessibility. Use semantic accent for text and buttons. Preserve mark pink for logos and graphical accents, and retain green/amber/red/blue status meanings.

The raw brand scale is now `brand.pink` / `--tv-pink-*` (50–950); `brand.orange` / `--tv-orange-*` are removed in this major version. Existing `--tv-accent*` semantic names stay stable and resolve to pink automatically. JSON consumers must migrate `brand.orange` to `brand.pink`; Tailwind raw palette classes migrate from `*-tv-orange-*` to `*-tv-pink-*`. Obsidian, typography, and geometry remain unchanged.

Light status foreground/soft-surface pairs are `success` / `successSoft` (`#157038` / `#EEFBF3`), `warning` / `warningSoft` (`#9A4A06` / `#FEF6E7`), `danger` / `dangerSoft` (`#B91C1C` / `#FEF2F2`), and `info` / `infoSoft` (`#1D4ED8` / `#EFF6FF`). In dark mode the four soft surfaces use Obsidian `#18181C` and retain the existing bright status foregrounds.

## Usage

The repository provides package files; npm registry publication is a separate release step. Consume the package through your chosen package workflow or vendor the files from a pinned commit.

```css
@import "@theorvane/design-system/tokens.css";

body { background: var(--tv-bg); color: var(--tv-fg); font-family: var(--tv-font-sans); }
button { background: var(--tv-accent); color: var(--tv-accent-fg); border-radius: var(--tv-radius-md); }
button:hover { background: var(--tv-accent-hover); }
```

Light is the default. System dark preference applies automatically unless the root has an explicit theme. Use `data-theme="light"`, `data-theme="dark"`, or `.dark` for an override; `.dark` wins if conflicting selectors are applied. Nested explicit theme containers are supported. Avoid setting conflicting overrides on one element. Typography names are stacks; font files are not bundled. Tile radius is a fractional number in JSON (`0.22`) and `22%` in CSS; the brand icon geometry below uses an exact 28-unit radius.

Tailwind CSS v4:

```css
@import "tailwindcss";
@import "@theorvane/design-system/tailwind.css";
```

```html
<button class="bg-tv-accent text-tv-accent-fg hover:bg-tv-accent-hover rounded-md">Continue</button>
```

The bridge imports `./tokens.css` and maps every palette, semantic, font, and radius variable with `@theme inline`. Font and radius utilities use the shared names (`font-sans`, `font-mono`, `rounded-md`); colors use `tv-` names.

JSON in Node 22:

```js
import tokens from '@theorvane/design-system/tokens.json' with { type: 'json' };
const accent = tokens.semantic.dark.accent.$value;
console.log(accent.hex, accent.colorSpace, accent.components);
const mappings = tokens.$extensions['org.theorvane.design-system'].productMapping;
```

## Product adoption

These are integration guides, not claims that downstream work has shipped. This repository initialization does not modify product repositories or their adoption PRs.

| Product | Adoption guidance |
| --- | --- |
| Graphstead | Import tokens at the application root, map existing theme aliases, and use accent for the active note indicator, primary CTA, focus ring, slash-menu selection, backlink highlight, and Diagonal Grid mark. Review light and dark states. Existing adoption work: [PR #19](https://github.com/Theorvane/Graphstead/pull/19). |
| IAMRouter | Map primary CTA, active sidebar tab, router strategy pill, Playground Send button, focus ring, and Handoff mark. Preserve semantic health/status colors. Existing adoption work: [PR #1248](https://github.com/Theorvane/IAMRouter/pull/1248). |
| OpenScene | Use the dark Obsidian editing canvas with accent for the timeline playhead, active clip/node selection, chat Send action, active tool, and focus ring. Existing adoption work: [PR #715](https://github.com/Theorvane/OpenScene/pull/715). **OpenScene 0.12.0 remains held**; this package does not authorize its release. |

## Brand DNA

- Canvas: **128 × 128**, rounded tile **rx = 28**.
- Obsidian tile gradient: **`#25262B` → `#18181C` → `#111114`**.
- Shared construction grid: **30 / 64 / 98**; stroke **14.8**; corner radii **r = 7.75–8.5**.
- Monochrome structural mark: **`#FFFFFF`**, with one accent color: **`#FF4D94`** on dark or **`#EA1C6F`** on light.
- Preserve each product's silhouette: Graphstead **Diagonal Grid**, IAMRouter **Handoff**, OpenScene **Open Slate**. Shared geometry and palette do not replace product identity.

## Validation and releases

Node 22+, zero runtime dependencies, no install step required:

```sh
npm test
```

Validation checks JSON structure and color values, exact CSS names and values in every theme block, Tailwind import and complete mapping, package exports, and WCAG 2.1 contrast. GitHub Actions workflow **CI** runs **Validate tokens and WCAG AA** for pushes to `main` and pull requests.

Use semantic versioning: breaking token names, types, or meanings require a major version; additive tokens a minor; compatible corrections a patch. Pin versions or commits in products and validate adoption before upgrades. Licensed under [MIT](LICENSE), copyright Theorvane.
