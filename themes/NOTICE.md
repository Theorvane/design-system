# Palette sources and adaptation

These are independent accessible UI adaptations inspired by the following palette projects, not official ports, affiliations, or endorsements. Seed color facts and source links are in `palettes.json`; `themes.json` is the deterministic, contrast-tuned result. No upstream application or theme implementation code is bundled.

| Preset | Palette reference | Upstream licensing reference |
| --- | --- | --- |
| Catppuccin | [Latte / Mocha](https://github.com/catppuccin/palette) | [MIT](https://github.com/catppuccin/palette/blob/main/LICENSE) |
| Tokyo Night | [Day / Night](https://github.com/folke/tokyonight.nvim) | [Apache-2.0](https://github.com/folke/tokyonight.nvim/blob/main/LICENSE) |
| Nord | [Snow Storm / Polar Night](https://www.nordtheme.com/docs/colors-and-palettes/) | [MIT](https://github.com/nordtheme/nord/blob/develop/license) |
| GitHub | [Primer Light / Dark](https://github.com/primer/primitives) | [MIT](https://github.com/primer/primitives/blob/main/LICENSE) |
| Gruvbox | [Light / Dark](https://github.com/morhetz/gruvbox) | [MIT/X11 declaration](https://github.com/morhetz/gruvbox#license) |
| Solarized | [Light / Dark](https://github.com/altercation/solarized) | [MIT](https://github.com/altercation/solarized/blob/master/LICENSE) |

Surfaces and hue direction follow the source families. Text, muted text, accents, focus rings and status foregrounds are darkened/lightened as needed for AA across every supported surface; these semantic values should not be treated as verbatim upstream palettes. Mark colors target the large-text/non-text threshold and are not normal body text. Borders used only as decoration remain intentionally subtle. Typography, rounded geometry, calm neutral chrome and portal behavior remain Theorvane's shared component system. Theorvane's default palette is unchanged.
