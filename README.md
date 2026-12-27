# Theorvane React components · 2.3.0

Drop-in React + TypeScript components built on [Radix UI Primitives](https://www.radix-ui.com/primitives), styled with the unchanged Signal Magenta/Pink v2 tokens. The 2.3.0 release refines component presentation with Orca-inspired calm, flat neutral surfaces and restrained accent color while retaining rounded geometry, without renaming or changing any component API, canonical token, palette value, or token metadata version.

## Install and entry points

This repository is not published to npm yet. Build a package from a reviewed checkout, then install the generated tarball in your product:

```sh
npm ci
npm run build
npm pack
# In the consuming application:
npm install /path/to/theorvane-design-system-2.3.0.tgz
```

Peer dependencies: **React and React DOM `^18.2.0 || ^19.0.0`**. Both React 18 and 19 are tested with strict TypeScript and server rendering. Use the same React version for both peers. Components ship as strict ESM JavaScript and `.d.ts` declarations; there is no CommonJS entry. Radix, CVA, clsx, and tailwind-merge are declared runtime dependencies. No fonts or icon package is required.

| Entry | Purpose |
| --- | --- |
| `@theorvane/design-system` or `/components` | Typed React component exports, `buttonVariants`, `badgeVariants`, `cva`, `Slot`, `cn` |
| `/styles.css` | Component styles; imports the standalone token CSS once |
| `/tokens.css` | Tokens only, no React or component styles |
| `/tokens.json` | Unchanged DTCG v2.0.0 palette and semantic tokens |
| `/tailwind.css` | Tailwind v4 `@theme inline` mapping; not a JavaScript preset |
| `/utils` | `cn()` without a client boundary |

Import styles once at the application root. All component CSS classes are namespaced `tv-`; no global reset is applied. `cn()` combines clsx conditions and resolves Tailwind conflicts. Class overrides are supported; use a later stylesheet or cascade layer for custom CSS rules.

## React / Vite

```tsx
import '@theorvane/design-system/styles.css';
import { Button, Card, CardContent, Field, Input } from '@theorvane/design-system';

export function App() {
  return <Card><CardContent>
    <Field id="workspace-name" label="Workspace name" description="Visible to your team." required>
      <Input placeholder="Studio" />
    </Field>
    <Button onClick={() => console.log('save')}>Save workspace</Button>
  </CardContent></Card>;
}
```

For Next.js App Router, import CSS in `app/layout.tsx` and render interactive examples from a client component:

```tsx
// app/layout.tsx
import '@theorvane/design-system/styles.css';
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-theme="dark"><body>{children}</body></html>;
}
```

```tsx
// app/workspace-actions.tsx
'use client';
import { Button, Dialog, DialogTrigger, DialogContent, DialogTitle,
  DialogDescription, DialogClose } from '@theorvane/design-system';

export function WorkspaceActions() {
  return <Dialog>
    <DialogTrigger asChild><Button>New workspace</Button></DialogTrigger>
    <DialogContent>
      <DialogTitle>Create a workspace</DialogTitle>
      <DialogDescription>Invite your team after setup.</DialogDescription>
      <DialogClose asChild><Button>Done</Button></DialogClose>
    </DialogContent>
  </Dialog>;
}
```

The compiled component entry and component modules retain `"use client"`; the package is not an RSC-only component library. No Next.js dependency is required, and the generic consumer SSR tests do not certify an entire Next.js application.

## Themes and Tailwind v4

### v2.3 calm flat presentation

The rounded component radius scale from v2.2 is unchanged: checkbox 6px, small controls 8px, medium controls 12px, large controls/floating surfaces 14px, inner menu items/active tabs 9px, cards/alerts/empty states 18px, dialogs/toasts 22px, sheets 24px on exposed corners, and pill controls 9999px. Original v2 token files and all 127 runtime exports remain compatible.

Static surfaces and controls have no drop shadows, inner highlights, sheen, or colored glow. Flat neutral surface steps and subtle hairlines provide structure; identifying control boundaries still meet 3:1. Only actual floating overlays use a small neutral shadow. Floating panels and Toast use 98% matte opacity with a subtle 3px blur and an opaque fallback; modal content remains opaque.

Use Signal Magenta for a genuine primary CTA, keyboard focus, and active checked/selected fills. Tabs, menu highlights, open accordions, avatar defaults, and secondary action hovers are neutral. Sliders use a neutral light thumb with a crisp muted border. Alerts use neutral bodies and hairline frames with semantic color confined to their small titles. Badges default to monochrome; explicit brand/status variants use only a 30% soft-surface tint. Danger actions are neutral with red text and a quiet tint on hover. The gallery has one primary button and no decorative pink stripe or hero aura.

Selected tabs retain a neutral identifying border and a short foreground-colored bottom indicator after focus leaves the tablist; both meet 3:1 against the active pill and track. Active labels use weight 600; inactive labels use muted AA text at weight 400. The soft surface step is decorative, not the sole selection cue. Twelve additional token-based checks and Chromium measurements for all three selected tabs across both themes and viewport sizes verify this persistent distinction, including background/border/indicator ratios, text contrast/weight differences, and the absence of shadows or gradients. `tabs-verification.json` and `tabs-*.png` contain the measured evidence.

Shared 150ms easing and a restrained press state remain; reduced motion disables transitions, active transforms, and Skeleton pulse. The component-only depth variables default to `none`; radii, timings and surface parameters remain in `src/styles.css`, leaving canonical token contracts unchanged. The portal scale (80/81/90/100/110) and Toast pointer behavior are unchanged.

Sixty-six derived contrast assertions cover matte panels over extreme backdrops, flat CTA fills, quiet badge tints, neutral callout bodies/titles, and softened control boundaries. Browser verification additionally checks no static shadows or CTA gradients, monochrome active tabs, neutral alert bodies, one primary CTA, preserved radii, actual matte surfaces, focus/motion, and the complete nested portal suite.

Light is the default; an unoverridden system dark preference switches automatically. Set `data-theme="light"`, `data-theme="dark"`, or `.dark` on **`<html>`** for consistent document-body portals. Do not set contradictory theme selectors on the same element. All foregrounds, backgrounds, focus rings, and status surfaces consume CSS variables, including dark variants. Reduced-motion preference disables component animations and transitions.

For a scoped theme, pass a themed DOM element to the `container` prop of portaled `*Content` components. Dialog/Sheet content includes its own Portal and Overlay; Select content includes Portal, Viewport, and scroll buttons. Popover, Tooltip, DropdownMenu, and ContextMenu content include their Portal. Do not wrap them in an additional Radix Portal.

The component stylesheet defines a document-level portal scale: `--tv-layer-modal-overlay` (80), `--tv-layer-modal-content` (81), `--tv-layer-floating` (90; Select, Popover, DropdownMenu, ContextMenu and submenus), `--tv-layer-tooltip` (100), and `--tv-layer-toast` (110). This keeps body-portaled floating controls above Dialog, AlertDialog, and Sheet surfaces. Override the scale as a group when integrating with application layers, preserving this order. These component layer variables do not change the canonical v2 token files.

```css
@import "tailwindcss";
@import "@theorvane/design-system/tailwind.css";
@import "@theorvane/design-system/styles.css";
```

The theme mapping supplies `bg-tv-accent`, `text-tv-accent-fg`, `ring-tv-ring`, raw `tv-pink-*` colors, `font-sans` / `font-mono`, and radius utilities. Token files can also be consumed independently of React.

## Component inventory

All DOM-facing wrappers forward refs and preserve the corresponding Radix or native props. Component roots, providers, groups, and triggers that need no extra styling retain the Radix API. Use trigger `asChild` with `Button` / `IconButton` for the shared visual treatment. `IconButton` requires an `aria-label`. Native controls do not accept `asChild` because they must keep their form semantics.

| Family | Exports / composition |
| --- | --- |
| Actions | `Button` (primary, secondary, ghost, danger, outline; sm/md/lg; loading), `IconButton`, `buttonVariants` |
| Identity and surfaces | `Badge` (neutral/brand/success/warning/danger/info), `Avatar` + `AvatarImage` / `AvatarFallback`, `Separator`, `Kbd`, `Card` + `CardHeader` / `CardTitle` / `CardDescription` / `CardContent` / `CardFooter` |
| Loading | `Skeleton`, `Spinner` (screen-reader label), determinate/indeterminate `Progress` |
| Text fields | `Input`, `Textarea`, Radix `Label`, `Field` with label/description/error/required |
| Choice controls | Radix `Checkbox`, `RadioGroup` + `RadioGroupItem`, `Switch`, `Slider` (one or multiple thumbs; horizontal/vertical) |
| Select | `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectLabel`, `SelectItem`, `SelectSeparator` |
| Dialog | `Dialog`, `DialogTrigger`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogClose` |
| Alert dialog | `AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogAction`, `AlertDialogCancel` |
| Floating content | `Popover`, `PopoverTrigger`, `PopoverAnchor`, `PopoverContent`, `PopoverClose`; `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent` |
| Menus | `DropdownMenu` / `ContextMenu`, corresponding `Trigger`, `Content`, `Item`, `Label`, `Separator`, `Group`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Sub`, `SubTrigger`, `SubContent` |
| Disclosure | `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent`; `Accordion`, `AccordionItem`, `AccordionTrigger` (includes Header), `AccordionContent` |
| Sheet / drawer | `Sheet`, `SheetTrigger`, `SheetContent` (left/right/bottom), `SheetTitle`, `SheetDescription`, `SheetClose`; matching `Drawer*` aliases |
| Navigation | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`; `ScrollArea` (includes viewport/scrollbars); `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator` |
| Feedback | `Alert` / `Callout` (status variants), `EmptyState` (title/description/icon/action) |
| Notifications | `ToastProvider`, `Toast`, `ToastTitle`, `ToastDescription`, `ToastAction` (Radix `altText` required), `ToastClose`, `ToastViewport` |
| Utilities | `cn`, `cva`, `VariantProps`, `Slot` (Radix namespace: `Slot.Root`) |

### Forms and errors

Wrap exactly one input-like control in `Field`. The wrapper owns the control ID; pass `id` to `Field` instead of its child. `Input`, `Textarea`, `Checkbox`, `Switch`, and `SelectTrigger` automatically inherit the ID and description/error connections. Caller-supplied `aria-describedby` IDs are preserved. Field errors set `aria-invalid` and render an announced error message. Use native `fieldset` / `legend` and explicit labels for grouped radios or multiple controls. Label every Slider using `aria-label` or `aria-labelledby` (each thumb gets a name); label Progress with its purpose.

```tsx
import { Field, Input, Select, SelectTrigger, SelectValue, SelectContent,
  SelectItem } from '@theorvane/design-system';

<Field id="email" label="Email" description="Use a work address." error="Enter a valid email." required>
  <Input type="email" autoComplete="email" />
</Field>

<Field label="Region" required>
  <Select defaultValue="us" required name="region">
    <SelectTrigger><SelectValue placeholder="Choose a region" /></SelectTrigger>
    <SelectContent><SelectItem value="us">United States</SelectItem><SelectItem value="eu">Europe</SelectItem></SelectContent>
  </Select>
</Field>
```

Loading buttons retain their accessible name, set `aria-busy`, and block activation. Disabled slotted links retain discoverability with `aria-disabled` and block click/keyboard activation. Provide visible loading or error text for longer operations; a `Skeleton` is decorative, so mark its containing region `aria-busy` and provide a label as appropriate.

### Toasts and composition

```tsx
import { useState } from 'react';
import { Button, ToastProvider, Toast, ToastTitle, ToastDescription,
  ToastClose, ToastViewport } from '@theorvane/design-system';

export function SaveAction() {
  const [open, setOpen] = useState(false);
  return <ToastProvider>
    <Button onClick={() => setOpen(true)}>Save</Button>
    <Toast open={open} onOpenChange={setOpen}>
      <ToastTitle>Saved</ToastTitle><ToastDescription>Changes are synchronized.</ToastDescription>
      <ToastClose>Dismiss</ToastClose>
    </Toast>
    <ToastViewport />
  </ToastProvider>;
}
```

Use one `ToastProvider` and `ToastViewport` per application notification region. Wrap tooltips in `TooltipProvider`. Dialogs, alert dialogs, and sheets require a title and useful description (or explicitly set `aria-describedby={undefined}` where a description is inappropriate). Choose `Alert`'s default `role="status"` for routine information and `role="alert"` for urgent errors. Pass descriptive alternative text to `AvatarImage`, or use an empty alt when adjacent text already identifies the person.

### Accessibility and identifying boundaries

The 70 existing text-contrast assertions are unchanged. Eighteen additional assertions cover ring, accent, and muted-control boundaries against each light/dark surface at **3:1**. Inputs and unselected controls use `fgMuted` boundaries. Focus indicators use a two-pixel Signal Magenta outline with a three-pixel gap, keeping the ring adjacent to the surrounding surface rather than the accent fill.

`border`, `borderStrong`, and `accentSoftBorder` are **decorative** and may not identify a control or selection alone. Use `accent` or `fgMuted` when a boundary carries meaning; pair selection color with a checkmark, text, or shape. Decorative separators/cards are intentionally subtle. The danger button uses the already-verified danger foreground on its paired soft surface rather than assuming white text is accessible on every status fill.

## Verification and preview

`npm test` builds ESM/declarations, checks token parity and 70 text + 18 non-text contrasts, then runs Vitest/Testing Library interaction and axe structural tests. `npm run test:pack` creates a tarball, verifies only intended files ship, installs it into an isolated consumer, and checks strict TypeScript + ESM/SSR/CSS/JSON with both React 18 and 19. `npm run test:browser` builds the **real packaged components** into a standalone preview, runs Chromium at 1440px and 390px in both themes, and checks computed colors, keyboard focus rings, reduced motion, axe WCAG rules, portal placement, overflow, and console errors.

The browser test saves `artifacts/preview/preview.html`, screenshots, and `verification.json`. Override output with `THEORVANE_PREVIEW_DIR`. The HTML is self-contained and interactive; open it directly to inspect the library. CI uploads this preview as the `component-preview` artifact. Browser tests require Playwright Chromium; on Linux install with `npx playwright install --with-deps chromium --only-shell`. These checks cover the showcase and documented compositions, not every downstream application state or arbitrary token combination.

The same Chromium run also checks 12 nested-portal configurations (both themes and viewport sizes, inside Dialog/AlertDialog/Sheet). Each checks six floating surfaces with `elementFromPoint`, verifies layer order and default body portals, and uses real pointer actions to select Beta and activate Popover, DropdownMenu, ContextMenu, and Toast actions; Tooltip is checked as a non-interactive surface. Evidence is saved in `layer-verification.json` and `layers-*.png`. Open `preview.html?layers=1&theme=dark&modal=dialog` (or `alert` / `sheet`) to inspect the regression composition interactively.

## Product migration

- **Graphstead:** import styles once at the web root; adopt actions/fields/dialogs incrementally while preserving existing editor behavior. Replace duplicated wrappers only after keyboard/focus checks in the product.
- **IAMRouter:** start with provider forms, navigation, status badges, menus, and Playground actions. Keep upstream health meanings separate from brand color.
- **OpenScene:** preserve the dark editing canvas, timeline controls, shortcuts, and existing release gates. **OpenScene 0.12.0 stays held**; adopting components does not authorize a release.

Existing token-only imports keep working. Package version **2.3.0** includes the calm-flat component presentation; canonical token metadata deliberately remains **2.0.0**. No product repository or live service is changed by this package. No npm publication is performed. The package remains MIT licensed.

---

# Theorvane Signal Magenta/Pink

Shared Signal Magenta / Pink and Obsidian tokens for Graphstead, IAMRouter, and OpenScene. Version **2.0.0** switches from v1 Signal Orange to the Theorvane-matched Signal Magenta/Pink palette (`#FF4D94` / `#EA1C6F` / `#C8135B`) and separates brand marks from accessible interface text.

The canonical JSON follows the [DTCG Format and Color Modules 2025.10](https://www.designtokens.org/tr/2025.10/format/) published by the W3C Design Tokens Community Group. Colors use sRGB objects; product mappings and package metadata live in `$extensions`. The canonical token metadata version is 2.0.0; the format specification is 2025.10, a Community Group report rather than a W3C Recommendation.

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

Node 22+ for development. Token files remain standalone; React components use the declared Radix and utility dependencies. Install the lockfile before verification:

```sh
npm ci
npm run build
npm run typecheck
npm test
npm run test:pack
PLAYWRIGHT_BROWSERS_PATH=.cache/playwright npx playwright install chromium --only-shell
PLAYWRIGHT_BROWSERS_PATH=.cache/playwright npm run test:browser
```

Validation checks JSON structure and color values, exact CSS names and values in every theme block, Tailwind import and complete mapping, package exports, and WCAG 2.1 contrast. GitHub Actions workflow **CI** runs **Validate tokens and WCAG AA** for pushes to `main` and pull requests.

Use semantic versioning: breaking token names, types, or meanings require a major version; additive tokens a minor; compatible corrections a patch. Pin versions or commits in products and validate adoption before upgrades. Licensed under [MIT](LICENSE), copyright Theorvane.
