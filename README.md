# @hiai-gg/hiai-ui

[![License: MIT](https://img.shields.io/badge/license-MIT-teal.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/version-1.8.0-127d77.svg)](./CHANGELOG.md)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

The unified **Svelte 5 + Tailwind CSS v4 + Bits UI** design system for the **HiAi** ecosystem and open-source Svelte applications.

- **Live Playground:** [https://hiai.gg/ui](https://hiai.gg/ui)
- **Legal & Privacy Demo:** [https://hiai.gg/ui/legal](https://hiai.gg/ui/legal)
- **Companion SDK:** [`@hiai-gg/hiai-sdk`](https://github.com/HiAi-gg/hiai-sdk) (zero-Svelte TypeScript 6 contracts, clients, and server utilities)
- **Rich-Text Editor Upstream:** [DocsMint.com](https://docsmint.com)
- **Lark Sticker Pack Source:** [Lark.Tours](https://lark.tours)

---

## Highlights

- **4-axis theming + customizable scrollbars:** `mode` (`light` / `dark`), `style` (**11 surface styles**), `palette` (**38 WCAG AA dual-mode palettes / 76 schemes**), `font` (**13 presets**), and `scrollbar` (`thin`, `default`, `bold`, `accent`, `hidden`).
- **11 distinct surface styles:** `hiai` (HiAi Canon), `glass` (Liquid Glass), `material` (Material), `minimal` (Minimal), `brutal` (Brutal), `editorial` (Editorial), `cyber` (Cyber Neon), `pop` (Pop 3D), `chamfer` (Mech Chamfer), `clay` (Clay Morph), and `wire` (Blueprint Wire).
- **Isolated embedded previews (`ThemeScope`):** embed light/dark/styled storefront previews inside any host workspace without mutating the host page or sibling previews (includes `PortalTarget` context and iframe init script helpers).
- **Modular subpath kits:** Studio builder & drag-and-drop (`./studio`), synchronized photo hotspots (`./hotspot`), Discover curation (`./discover`), Directory listings (`./directory`), Travel itineraries & inquiries (`./travel`), universal Carousels (`./carousel`), Commerce cards & details (`./commerce`), zero-dep Maps & 3D Globe (`./map`), SVG Charts (`./charts`), Motion & Media FX (`./motion`, `./fx`).
- **Mobile & Floating Chrome:** `MobileBottomDock` (`scrollable`, `bar`, `floating-icons` — HiAi-Sound pattern), swipeable `MobileDrawer` & `BottomSheet`, `FloatingContacts`, 3-mode `FeedbackWindow` & `AiAssistantWindow` (with Clear/Delete Data drawer), synced `CookieConsentBanner`, `LegalTabs`, and `PrivacyDataPanel`.
- **7 Lazy Emoji Packs & Shaped Flags:** `sensa`, `emojitwo`, `lark` (60 unified die-cut SVGs from [Lark.Tours](https://lark.tours)), `dotto`, `fun-emoji`, `iconic-drills`, `beedii`, plus inline SVG flags (`round` / `square` / `rect`, `flat` / `glass`) and **top 10 world languages** with automatic Arabic RTL.
- **DocsMint.com TipTap v3.35 Editor:** lazy subpath `@hiai-gg/hiai-ui/editor` with Visual, Markdown, and JSON modes, plus inline emoji picker synced to the active emoji collection.

---

## Quick Start

### 1. Install

```bash
bun add @hiai-gg/hiai-ui @hiai-gg/hiai-sdk
```

Or pin an exact GitHub tag / commit SHA for reproducible builds:

```json
{
  "dependencies": {
    "@hiai-gg/hiai-ui": "github:HiAi-gg/hiai-ui#v1.8.0"
  }
}
```

### 2. Import Styles (`src/app.css`)

```css
@import "tailwindcss";
@import "@hiai-gg/hiai-ui/styles/tokens.css";
@import "@hiai-gg/hiai-ui/styles/all-styles.css";
@import "@hiai-gg/hiai-ui/styles/palettes/core.css";
@import "@hiai-gg/hiai-ui/styles/palettes/extended.css";
@import "@hiai-gg/hiai-ui/styles/fonts.css";
@source "../node_modules/@hiai-gg/hiai-ui/dist";
```

### 3. Add the Vite Plugin (`vite.config.ts`)

```ts
import { sveltekit } from '@sveltejs/kit/vite';
import { hiaiUi } from '@hiai-gg/hiai-ui/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [hiaiUi(), sveltekit()],
});
```

### 4. Wrap Root Layout (`+layout.svelte`)

```svelte
<script lang="ts">
  import { ThemeProvider } from '@hiai-gg/hiai-ui/theme';
  let { children } = $props();
</script>

<ThemeProvider
  defaultMode="light"
  defaultStyle="hiai"
  defaultPalette="mint-canon"
  defaultFont="hiai"
  defaultScrollbar="default"
  loadGoogleFonts={true}
>
  {@render children()}
</ThemeProvider>
```

Use `<ThemeScope mode="dark" style="chamfer" palette="cobalt-pro">` whenever you need an isolated preview container (such as a Studio canvas or theme picker card).

---

## Subpath Exports

| Subpath | Purpose |
|---|---|
| `@hiai-gg/hiai-ui` | Core layout composites (`SiteHeader`, `SiteFooter`, `AdminSidebar`, `DataTable`, `DatePicker`, `EmptyState`, etc.) |
| `@hiai-gg/hiai-ui/components/ui/<name>/index` | Deep-path shadcn-svelte / Bits UI primitives (tree-shakeable, SSR-safe) |
| `@hiai-gg/hiai-ui/theme` | `ThemeProvider`, `ThemeScope`, `ThemeModeToggle`, `ThemeCustomizer`, palettes, contrast & iframe init helpers |
| `@hiai-gg/hiai-ui/styles/tokens.css` | OKLCH semantic tokens, surface variables, z-index layers, customizable scrollbars |
| `@hiai-gg/hiai-ui/styles/all-styles.css` | All 11 surface styles (`hiai`..`wire`) |
| `@hiai-gg/hiai-ui/styles/palettes/{core,extended}.css` | 16 core + 22 extended WCAG AA dual-mode palettes (76 schemes) |
| `@hiai-gg/hiai-ui/hotspot` | `HotspotImage` — crop-safe normalized `0..1` photo pins synced with keyboard/drag list & version guard |
| `@hiai-gg/hiai-ui/studio` | `TemplatePicker`, `SortableList` (full-row drag-and-drop + keyboard), `ViewportSwitcher`, `SectionInspector`, `SaveStatusIndicator`, `RevisionHistory`, `PublishErrorBanner` |
| `@hiai-gg/hiai-ui/discover` | `DiscoverCard`, `DevicePreviewGallery` |
| `@hiai-gg/hiai-ui/directory` | `ActiveFilterChips`, `DirectoryBusinessCard`, `DirectoryResourceCard` |
| `@hiai-gg/hiai-ui/travel` | `TourCard`, `ItineraryTimeline`, `TourInquiryForm` |
| `@hiai-gg/hiai-ui/commerce` | `StorefrontHeader`, `StorefrontHero`, `StorefrontCollection`, `ProductCard`, `ServiceCard`, `ProductDetail`, `ServiceDetail`, `CartDrawer`, `ComparisonMatrix`, `ColorWallTile` |
| `@hiai-gg/hiai-ui/carousel` | `Carousel`, `MediaCarousel` (photo/video/quote/card + lightbox), `CarouselMenu`, `CarouselPagination` |
| `@hiai-gg/hiai-ui/map` | Zero-dep `InteractiveMap` (Equal Earth, 3D Globe, Mercator), geodesic routes & location picker |
| `@hiai-gg/hiai-ui/charts` | Zero-dep `Sparkline`, `BarChart`, `DonutChart`, `AreaChart`, `TimeRangeSelector` |
| `@hiai-gg/hiai-ui/editor` | Lazy DocsMint.com TipTap v3.35 editor (`HiAiEditor`, `MarkdownToggle`, `JsonToggle`, synced `HiAiEmoji` node) |
| `@hiai-gg/hiai-ui/emoji` | 7 lazy-loaded emoji packs (`sensa`, `emojitwo`, `lark`, `dotto`, `fun-emoji`, `iconic-drills`, `beedii`) |
| `@hiai-gg/hiai-ui/flags` | Inline SVG flags (`round`, `square`, `rect`; `flat`, `glass`) & top 10 world languages / RTL helper |
| `@hiai-gg/hiai-ui/mobile` | `MobileBottomDock`, `MobileDrawer`, `BottomSheet` |
| `@hiai-gg/hiai-ui/floating` | `FloatingDock`, `FloatingContacts`, `ScrollToTop`, `CompareTray`, `FeedbackWindow`, `AiAssistantWindow` |
| `@hiai-gg/hiai-ui/chrome` | `CookieConsentBanner`, `LegalTabs`, `PrivacyDataPanel`, `SearchModal`, `KeyboardShortcutsModal`, `AgeGate`, `SeoHead`, `SplitPane` |
| `@hiai-gg/hiai-ui/motion` | `Reveal`, `ParallaxBand`, `Tilt3dCard`, `MarqueeStrip` |
| `@hiai-gg/hiai-ui/fx` | `GlowBlobs`, `MeshBackdrop`, `NoiseOverlay`, `VideoShowcase`, `AudioPlayer` |
| `@hiai-gg/hiai-ui/interactions` | `swipe`, `rovingTabindex`, `focusTrap`, `registerShortcuts`, `reorderList`, `computeDropIndex` |
| `@hiai-gg/hiai-ui/content` | `CalendarGrid`, `TelemetryBar`, `FaqAccordion`, `NewsletterBanner`, `AffiliateDisclosure`, `TicketPanel` |
| `@hiai-gg/hiai-ui/icons` | `HiAiUiLogo` (tilted white pencil **H** mark) |
| `@hiai-gg/hiai-ui/vite` | `hiaiUi()` Vite optimizer for fast Lucide deep-import transforms |

---

## AI, Agent & Native Mobile Endpoints

Hosted alongside the live playground at `https://hiai.gg/ui`:

- Machine manifest: [`/hiai-ui-manifest.json`](https://hiai.gg/ui/hiai-ui-manifest.json)
- W3C Design Tokens (iOS / Android / Flutter / React Native): [`/design-tokens.json`](https://hiai.gg/ui/design-tokens.json)
- OpenAPI 3.1 spec (ChatGPT Actions / Gemini Tools): [`/openapi.json`](https://hiai.gg/ui/openapi.json)
- Concise LLM guide: [`/llms.txt`](https://hiai.gg/ui/llms.txt)
- Agent rules: [`/SKILL.md`](https://hiai.gg/ui/SKILL.md) · [`/GEMINI.md`](https://hiai.gg/ui/GEMINI.md) · [`/CLAUDE.md`](https://hiai.gg/ui/CLAUDE.md)

---

## HiAi Ecosystem

- [HiAi](https://hiai.gg) — Ecosystem hub & UI playground (`https://hiai.gg/ui`)
- [`@hiai-gg/hiai-sdk`](https://github.com/HiAi-gg/hiai-sdk) — Companion TypeScript 6 SDK & `webs-store/1` contracts
- [DocsMint.com](https://docsmint.com) — Rich-text editor upstream & knowledge platform
- [Lark.Tours](https://lark.tours) — Source of the unified 60-sticker Lark SVG collection
- [ExpatFlow.com](https://expatflow.com) · [Croco.Team](https://croco.team) · [GoalsPlanning.com](https://goalsplanning.com)
- **HiAi-Admin** · **HiAi-Observe** · **HiAi-Sound**

---

## Development & Verification

```bash
bun run check:oss   # OSS hygiene & secret/leak gate
bun run check       # svelte-kit sync && svelte-check (0 errors)
bun run build       # svelte-package -> dist/
bun run test        # vitest (jsdom)
```

---

## Documentation & Governance

- [MIGRATION.md](./MIGRATION.md) — Upgrade guide
- [CHANGELOG.md](./CHANGELOG.md) — Release notes
- [NOTICE](./NOTICE) — Third-party emoji & artwork attributions
- [CONTRIBUTING.md](./CONTRIBUTING.md) · [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) · [SECURITY.md](./SECURITY.md)
- [LICENSE](./LICENSE) — MIT © HiAi
