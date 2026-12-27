# Theme gallery

Real Radix components from **v2.4.0**, with the approved calm, flat Theorvane default. These screenshots show the library showcase, not downstream product adoption. All presets are independent AA-tuned adaptations; see [palette attribution](../themes/NOTICE.md).

## Default: Theorvane

Signal Magenta is reserved for emphasis and keyboard focus. Neutral surfaces, rounded geometry, and persistent monochrome tab indicators remain consistent across modes.

| Desktop · light | Desktop · dark |
| --- | --- |
| ![Theorvane light desktop showcase with neutral cards and a magenta primary action](images/theorvane-light-1440.png) | ![Theorvane dark desktop showcase with Obsidian surfaces and restrained magenta emphasis](images/theorvane-dark-1440.png) |

| Mobile · light | Mobile · dark |
| --- | --- |
| <img src="images/theorvane-light-390.png" width="390" alt="Theorvane light mobile showcase with stacked component cards"> | <img src="images/theorvane-dark-390.png" width="390" alt="Theorvane dark mobile showcase with stacked component cards"> |

## Optional presets

Import only the presets you use, or opt into `@theorvane/design-system/themes/all.css`. All modes share component structure and accessible semantic roles; changing the theme does not change component APIs.

### Catppuccin · Latte / Mocha

| Light | Dark |
| --- | --- |
| ![Catppuccin light desktop Radix component showcase](images/catppuccin-light-1440.png) | ![Catppuccin dark desktop Radix component showcase](images/catppuccin-dark-1440.png) |

### Tokyo Night · Day / Night

| Light | Dark |
| --- | --- |
| ![Tokyo Night light desktop Radix component showcase](images/tokyo-night-light-1440.png) | ![Tokyo Night dark desktop Radix component showcase](images/tokyo-night-dark-1440.png) |

### Nord · Snow Storm / Polar Night

| Light | Dark |
| --- | --- |
| ![Nord light desktop Radix component showcase](images/nord-light-1440.png) | ![Nord dark desktop Radix component showcase](images/nord-dark-1440.png) |

### GitHub · Light / Dark

| Light | Dark |
| --- | --- |
| ![GitHub light desktop Radix component showcase](images/github-light-1440.png) | ![GitHub dark desktop Radix component showcase](images/github-dark-1440.png) |

### Gruvbox · Light / Dark

| Light | Dark |
| --- | --- |
| ![Gruvbox light desktop Radix component showcase](images/gruvbox-light-1440.png) | ![Gruvbox dark desktop Radix component showcase](images/gruvbox-dark-1440.png) |

### Solarized · Light / Dark

| Light | Dark |
| --- | --- |
| ![Solarized light desktop Radix component showcase](images/solarized-light-1440.png) | ![Solarized dark desktop Radix component showcase](images/solarized-dark-1440.png) |

## Use a preset

```tsx
import '@theorvane/design-system/styles.css';
import '@theorvane/design-system/themes/catppuccin.css';
import { applyTheme } from '@theorvane/design-system/themes';

// Run in a client event or effect; set matching HTML attributes during SSR.
applyTheme(document.documentElement, 'catppuccin', 'dark');
```

See [React / Next.js setup and theme behavior](../README.md#switching-themes-in-react--nextjs) for root attributes, automatic system mode, body portals, and bundle choices.

## Screenshot provenance

- Captured from the real built v2.4.0 showcase using Chromium, not visual mockups.
- Source: tag `v2.4.0`, commit `88ae4753f86fd79d76e7835eca4fe26ce85e358b`. The capture commit `9f659b0df7af66b239e934c886dd4a8c282552df` has an identical repository tree.
- Original browser widths: 1440px desktop and 390px mobile. Images show the complete page at native resolution. PNG compression is lossless: no resizing, palette quantization, decorative edits, or omitted page sections.
- Regenerate complete, interactive evidence with `npm ci`, `npm run build`, `npx playwright install chromium --only-shell`, and `npm run test:browser`. Output is `artifacts/preview/`; the browser suite also verifies every theme and nested portal composition.
- Screenshots illustrate a verified showcase. They do not certify every downstream application state.

[Back to package documentation](../README.md)
