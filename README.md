# @hiai-gg/hiai-ui

[![npm](https://img.shields.io/npm/v/%40hiai-gg%2Fhiai-ui.svg)](https://www.npmjs.com/package/@hiai-gg/hiai-ui)
[![License: MIT](https://img.shields.io/badge/license-MIT-teal.svg)](./LICENSE)
[![Svelte 5](https://img.shields.io/badge/Svelte-5-ff3e00.svg)](https://svelte.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-06b6d4.svg)](https://tailwindcss.com)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

The unified **Svelte 5 + Tailwind CSS v4 + Bits UI** design system for the **HiAi** ecosystem and open-source Svelte applications.

[**npm Package**](https://www.npmjs.com/package/@hiai-gg/hiai-ui) · [**GitHub**](https://github.com/HiAi-gg/hiai-ui) · [**Live Playground**](https://hiai.gg/ui/) · [**Legal & Privacy Demo**](https://hiai.gg/ui/legal) · [**Companion SDK (`@hiai-gg/hiai-sdk`)**](https://www.npmjs.com/package/@hiai-gg/hiai-sdk)

- **Rich-Text Editor Upstream:** [DocsMint.com](https://docsmint.com)
- **Lark Sticker Pack Source:** [Lark.Tours](https://lark.tours)

---

## Highlights

- **4-axis theming + customizable scrollbars:** `mode` (`light` / `dark`), `style` (**11 surface styles**), `palette` (**38 WCAG AA dual-mode palettes / 76 schemes**), `font` (**13 presets**), and `scrollbar` (`thin`, `default`, `bold`, `accent`, `hidden`).
- **11 distinct surface styles:** `hiai` (HiAi Canon), `glass` (Liquid Glass), `material` (Material), `minimal` (Minimal), `brutal` (Brutal), `editorial` (Editorial), `cyber` (Cyber Neon), `pop` (Pop 3D), `chamfer` (Mech Chamfer), `clay` (Clay Morph), and `wire` (Blueprint Wire).
- **Isolated embedded previews (`ThemeScope`):** embed light/dark/styled previews inside any workspace without mutating the host page or sibling previews (includes `PortalTarget` context and iframe theme init helpers).
- **Desktop navigation & region chrome (`./chrome`):** `HeaderNav` with single-column dropdowns and multi-column mega-menus (hover-intent, keyboard Arrow/Escape, RTL-safe), dual-mode `SearchBar` (`mode="inline" | "modal"`), universal `GeoBanner`, `ShareLinks`, consent-aware `AnalyticsGtm`, upgraded `SeoHead` (OG + Twitter Card), `CookieConsentBanner`, `LegalTabs`, `PrivacyDataPanel`, `AgeGate`, and `SplitPane`.
- **Modular subpath kits:** Auth forms (`./auth`), 7 landing sections (`./sections`), Studio builder & drag-and-drop (`./studio`), synchronized photo hotspots (`./hotspot`), Discover curation (`./discover`), Directory listings (`./directory`), Travel itineraries & inquiries (`./travel`), universal Carousels (`./carousel`), Commerce cards & storefront (`./commerce`), zero-dep Maps & 3D Globe (`./map`), SVG Charts (`./charts`), Motion (`./motion`, incl. `ScrollScene`), and Media FX (`./fx`).
- **Mobile & Floating Chrome:** `MobileBottomDock` (`scrollable`, `bar`, `floating-icons` — HiAi-Sound pattern), 4-side `Sheet`, swipeable `MobileDrawer` & `BottomSheet`, `FloatingContacts`, 3-mode `FeedbackWindow` (with uniform theme-synced rating emojis) & `AiAssistantWindow` (with Clear/Delete Data drawer).
- **7 Lazy Emoji Packs & Shaped Flags:** `sensa`, `emojitwo`, `lark` (60 unified die-cut SVGs from [Lark.Tours](https://lark.tours)), `dotto`, `fun-emoji`, `iconic-drills`, `beedii`, plus inline SVG flags (`round` / `square` / `rect`, `flat` / `glass`) and **top 10 world languages** with automatic Arabic RTL.
- **DocsMint.com TipTap v3.35 Editor:** lazy subpath `@hiai-gg/hiai-ui/editor` with Visual, Markdown, and JSON modes, plus inline emoji picker synced to the active emoji collection.

---

## Installation

### From npm (recommended)

```bash
bun add @hiai-gg/hiai-ui @hiai-gg/hiai-sdk
# or
npm install @hiai-gg/hiai-ui @hiai-gg/hiai-sdk
```

**Core dependencies / peers:**
- Required peer: `svelte ^5.0.0` (and `@sveltejs/kit ^2.70.3 || ^3.0.0` if using SvelteKit).
- Styling: `tailwindcss ^4.0.0`.
- Installed automatically with `@hiai-gg/hiai-ui`: `bits-ui`, `lucide-svelte`, `svelte-sonner`, `clsx`, `tailwind-merge`, `tailwind-variants`, `@dicebear/core`, `@dicebear/fun-emoji`.
- Optional editor peers (only needed if you import `@hiai-gg/hiai-ui/editor*`): `@tiptap/*`, `lowlight`, `svelte-tiptap`, `docx`, `prosemirror-docx`.

### From GitHub (immutable tag pin fallback)

```json
{
  "dependencies": {
    "@hiai-gg/hiai-ui": "github:HiAi-gg/hiai-ui#v1.10.0"
  }
}
```

---

## Quick Start

### 1. Import Styles (`src/app.css`)

```css
@import "tailwindcss";
@import "@hiai-gg/hiai-ui/styles/tokens.css";
@import "@hiai-gg/hiai-ui/styles/all-styles.css";
@import "@hiai-gg/hiai-ui/styles/palettes/core.css";
@import "@hiai-gg/hiai-ui/styles/palettes/extended.css";
@import "@hiai-gg/hiai-ui/styles/fonts.css";
@source "../node_modules/@hiai-gg/hiai-ui/dist";
```

### 2. Add the Vite Plugin (`vite.config.ts`)

```ts
import { sveltekit } from '@sveltejs/kit/vite';
import { hiaiUi } from '@hiai-gg/hiai-ui/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [hiaiUi(), sveltekit()],
});
```

### 3. Wrap Root Layout (`+layout.svelte`)

```svelte
<script lang="ts">
  import { ThemeProvider } from '@hiai-gg/hiai-ui/theme';
  import { GeoBanner, HeaderNav, SearchBar } from '@hiai-gg/hiai-ui/chrome';

  let { children } = $props();
  let search = $state('');

  const navItems = [
    {
      label: 'Explore',
      groups: [
        {
          heading: 'Design System',
          items: [
            { label: 'Components', href: '/components', description: 'Accessible Svelte 5 primitives' },
            { label: 'Themes', href: '/themes', description: '11 styles × 38 WCAG AA palettes' },
          ],
        },
        {
          heading: 'Commerce',
          items: [
            { label: 'Storefront', href: '/shop', description: 'Product, hotspot & travel kits' },
          ],
        },
      ],
    },
    { label: 'Docs', href: '/docs' },
  ];
</script>

<ThemeProvider
  defaultMode="light"
  defaultStyle="hiai"
  defaultPalette="mint-canon"
  defaultFont="hiai"
  defaultScrollbar="default"
  loadGoogleFonts={true}
>
  <GeoBanner
    flagCode="br"
    lang="pt-BR"
    message="Você está vendo Europa (EUR). Mudar para Brasil (BRL)?"
    switchLabel="Mudar para Brasil"
    stayLabel="Continuar aqui"
    storageKey="app-geo-choice"
  />
  <header class="flex items-center justify-between gap-4 border-b px-4 py-3">
    <HeaderNav items={navItems} />
    <SearchBar mode="inline" bind:value={search} placeholder="Search..." />
  </header>
  {@render children()}
</ThemeProvider>
```

Use `<ThemeScope mode="dark" style="chamfer" palette="cobalt-pro">` whenever you need an isolated preview container (such as a Studio canvas or theme picker card).

---

## Subpath Exports

| Subpath | Key Exports / Purpose |
|---|---|
| `@hiai-gg/hiai-ui` | Core composites (`SiteHeader`, `SiteFooter`, `SimpleSelect`, `Pagination`, `AdminSidebar`, `AdminHeader`, `StatusBadge`, `DataTable`, `DatePicker`, `DateRangePicker`, `EmptyState`, `HeaderNav`) |
| `@hiai-gg/hiai-ui/components/ui/<name>/index` | Deep-path shadcn-svelte / Bits UI primitives (tree-shakeable, SSR-safe) |
| `@hiai-gg/hiai-ui/theme` | `ThemeProvider`, `ThemeScope`, `ThemeModeToggle`, `ThemeCustomizer`, palettes, contrast & iframe init helpers |
| `@hiai-gg/hiai-ui/styles/tokens.css` | OKLCH semantic tokens, surface variables, z-index layers, customizable scrollbars |
| `@hiai-gg/hiai-ui/styles/all-styles.css` | All 11 surface styles (`hiai`..`wire`) |
| `@hiai-gg/hiai-ui/styles/palettes/{core,extended}.css` | 16 core + 22 extended WCAG AA dual-mode palettes (76 schemes) |
| `@hiai-gg/hiai-ui/chrome` | `HeaderNav` (dropdown & mega-menu), `GeoBanner`, `SearchBar` (`inline` / `modal`), `SearchModal`, `ShareLinks`, `AnalyticsGtm`, `CookieConsentBanner`, `LegalTabs`, `PrivacyDataPanel`, `AgeGate`, `SeoHead` (OG + Twitter Card), `SplitPane`, `PwaInstallPrompt`, `KeyboardShortcutsModal`, `ReadingProgress`, `Breadcrumbs` |
| `@hiai-gg/hiai-ui/motion` | `Reveal`, `ParallaxBand`, `Tilt3dCard`, `MarqueeStrip`, `ScrollScene` |
| `@hiai-gg/hiai-ui/fx` | `GlowBlobs`, `MeshBackdrop`, `NoiseOverlay`, `VideoShowcase`, `AudioPlayer` |
| `@hiai-gg/hiai-ui/commerce` | `StorefrontHeader`, `StorefrontHero`, `StorefrontCollection`, `GeoBanner`, `ProductCard`, `ServiceCard`, `ProductDetail`, `ServiceDetail`, `CartDrawer`, `ComparisonMatrix`, `ColorWallTile` |
| `@hiai-gg/hiai-ui/hotspot` | `HotspotImage` — crop-safe normalized `0..1` photo pins synced with keyboard/drag list & version guard |
| `@hiai-gg/hiai-ui/studio` | `TemplatePicker`, `SortableList` (full-row drag-and-drop + keyboard), `ViewportSwitcher`, `SectionInspector`, `SaveStatusIndicator`, `RevisionHistory`, `PublishErrorBanner` |
| `@hiai-gg/hiai-ui/discover` | `DiscoverCard`, `DevicePreviewGallery` |
| `@hiai-gg/hiai-ui/directory` | `ActiveFilterChips`, `DirectoryBusinessCard`, `DirectoryResourceCard` |
| `@hiai-gg/hiai-ui/travel` | `TourCard`, `ItineraryTimeline`, `TourInquiryForm` |
| `@hiai-gg/hiai-ui/carousel` | `Carousel`, `MediaCarousel` (photo/video/quote/card + autoplay + lightbox), `CarouselMenu`, `CarouselPagination` |
| `@hiai-gg/hiai-ui/map` | Zero-dep `InteractiveMap` (Equal Earth, 3D Globe, Mercator, wheel zoom), geodesic routes & location picker |
| `@hiai-gg/hiai-ui/charts` | Zero-dep `Sparkline`, `BarChart`, `DonutChart`, `AreaChart`, `TimeRangeSelector` |
| `@hiai-gg/hiai-ui/editor` | Lazy DocsMint.com TipTap v3.35 editor (`HiAiEditor`, `MarkdownToggle`, `JsonToggle`, synced `HiAiEmoji` node) |
| `@hiai-gg/hiai-ui/emoji` | 7 lazy-loaded emoji packs (`sensa`, `emojitwo`, `lark`, `dotto`, `fun-emoji`, `iconic-drills`, `beedii`) |
| `@hiai-gg/hiai-ui/flags` | Inline SVG flags (`round`, `square`, `rect`; `flat`, `glass`) & top 10 world languages / RTL helper |
| `@hiai-gg/hiai-ui/auth` | Backend-agnostic `AuthSignInForm`, `AuthSignUpForm` |
| `@hiai-gg/hiai-ui/sections` | `HeroSection`, `FeatureGrid`, `PricingSection`, `CtaSection`, `StatsSection`, `TestimonialsSection`, `ProblemSolutionSection` |
| `@hiai-gg/hiai-ui/mobile` | `MobileBottomDock`, `MobileDrawer`, `BottomSheet`, `Sheet` (`top` / `right` / `bottom` / `left`) |
| `@hiai-gg/hiai-ui/floating` | `FloatingDock`, `FloatingContacts`, `ScrollToTop`, `CompareTray`, `FeedbackWindow`, `AiAssistantWindow` |
| `@hiai-gg/hiai-ui/interactions` | `swipe`, `rovingTabindex`, `focusTrap`, `registerShortcuts`, `reorderList`, `computeDropIndex` |
| `@hiai-gg/hiai-ui/content` | `Chip`, `MetaLabel`, `MetaRow`, `Timeline`, `ArticleGrid`, `CalendarGrid`, `TelemetryBar`, `FaqAccordion`, `NewsletterBanner`, `AffiliateDisclosure`, `TicketPanel` |
| `@hiai-gg/hiai-ui/icons` | `HiAiUiLogo` (tilted white pencil **H** mark) |
| `@hiai-gg/hiai-ui/vite` | `hiaiUi()` Vite optimizer for fast Lucide deep-import transforms |

---

## Usage Rules (6 Core Principles)

1. **Semantic tokens only:** Use theme CSS variables (`var(--primary)`, `var(--background)`, `var(--card)`, `var(--border)`) instead of hardcoded palette hex values so all 11 styles × 38 dual-mode palettes stay accessible.
2. **Isolate previews with `ThemeScope`:** Wrap embedded canvases, theme cards, or multi-brand previews in `<ThemeScope>` so styles, portals, and fonts never leak into the host app or sibling previews.
3. **Import via subpath exports:** Always import from `@hiai-gg/hiai-ui/<subpath>` (especially `./editor`, `./map`, `./charts`, and `./components/ui/<name>/index`) to keep bundles lean and SSR-safe.
4. **Zero brand lock-in:** Components are strictly prop-driven — pass your own copy, links, icons, currencies, and API handlers; no domains, tracking IDs, or secrets live in the package.
5. **Accessible, RTL-ready, mobile-first:** Verify designs at `360px`, `390px`, `768px`, and `1440px`, dark mode, Arabic RTL (`dir="rtl"`), keyboard navigation, and 200% text scaling.
6. **Pin cleanly & keep server code separate:** Install via npm (`@hiai-gg/hiai-ui`) or immutable `#vX.Y.Z` GitHub tags; keep all API tokens, HS256 signing, and CRM database writes inside `@hiai-gg/hiai-sdk/server`.

---

## AI, Agent & Native Mobile Endpoints

Hosted alongside the live playground at `https://hiai.gg/ui/`:

- Machine manifest: [`/hiai-ui-manifest.json`](https://hiai.gg/ui/hiai-ui-manifest.json)
- W3C Design Tokens (iOS / Android / Flutter / React Native): [`/design-tokens.json`](https://hiai.gg/ui/design-tokens.json)
- OpenAPI 3.1 spec (ChatGPT Actions / Gemini Tools): [`/openapi.json`](https://hiai.gg/ui/openapi.json)
- Concise LLM guide: [`/llms.txt`](https://hiai.gg/ui/llms.txt)
- Agent rules: [`/SKILL.md`](https://hiai.gg/ui/SKILL.md) · [`/GEMINI.md`](https://hiai.gg/ui/GEMINI.md) · [`/CLAUDE.md`](https://hiai.gg/ui/CLAUDE.md)

---

## Scripts & Local Playground

```bash
bun run dev              # Start local Vite playground dev server
bun run build            # Build library package (svelte-package -> dist/)
bun run build:playground # Build static playground mounted at /ui (adapter-static -> build-playground/)
bun run check            # svelte-kit sync && svelte-check (0 errors)
bun run test             # Run Vitest suite (jsdom)
bun run check:oss        # OSS hygiene & secret/leak gate
```

---

## HiAi Ecosystem

- [HiAi](https://hiai.gg) — Ecosystem hub & UI playground ([https://hiai.gg/ui/](https://hiai.gg/ui/))
- [`@hiai-gg/hiai-sdk`](https://github.com/HiAi-gg/hiai-sdk) — Companion TypeScript 6 SDK & `webs-store/1` contracts
- [DocsMint.com](https://docsmint.com) — Rich-text editor upstream & knowledge platform
- [Lark.Tours](https://lark.tours) — Source of the unified 60-sticker Lark SVG collection
- [ExpatFlow.com](https://expatflow.com) · [Croco.Team](https://croco.team) · [GoalsPlanning.com](https://goalsplanning.com)
- **HiAi-Admin** · **HiAi-Observe** · **HiAi-Sound**

---

## Upstream Sources & Licenses

All bundled artwork, map data, flags, fonts, UI libraries, and ecosystem patterns are credited in full in [NOTICE](./NOTICE):

| Asset / Subsystem | Source | License |
|---|---|---|
| **7 Emoji Packs** (`sensa`, `emojitwo`, `lark`, `dotto`, `fun-emoji`, `iconic-drills`, `beedii`) | [Sensa](https://github.com/sensadesign/sensaemoji) · [EmojiTwo](https://emojitwo.github.io/) · [Lark.Tours](https://lark.tours) · [Dotto](https://github.com/meritite-union/dotto-emoji) · [DiceBear](https://www.dicebear.com/styles/fun-emoji) · [Iconic Drills](https://github.com/roblo3x/iconic-drills-pack) · [Beedii](https://github.com/webkul/beedii) | MIT / CC BY 4.0 / CC0 1.0 |
| **Inline SVG Flags** (`src/flags/svg-data.ts`) | [Circle Flags by HatScripts](https://github.com/HatScripts/circle-flags) | MIT |
| **World Map & 3D Globe** (`src/map/world-data.ts`) | [Natural Earth 110m](https://www.naturalearthdata.com/) | Public Domain (CC0) |
| **Rich-Text Editor** (`./editor*`) | [DocsMint.com](https://docsmint.com) · [TipTap v3](https://tiptap.dev) · [ProseMirror](https://prosemirror.net) · `lowlight` · `docx` | MIT / BSD-3-Clause |
| **UI Primitives & Icons** | [Bits UI](https://bits-ui.com) · [shadcn-svelte](https://shadcn-svelte.com) · [Lucide](https://lucide.dev) · [svelte-sonner](https://github.com/wobsoriano/svelte-sonner) · [Tailwind CSS v4](https://tailwindcss.com) | MIT / ISC |
| **Typography Presets** (13 presets, 10 scripts) | [Google Fonts](https://fonts.google.com) (Inter, Onest, Plus Jakarta Sans, Syne, Noto Sans, etc.) | SIL OFL 1.1 / Apache-2.0 |
| **Mobile Dock Pattern** | **HiAi-Sound** (`MobileBottomDock`) | MIT |

---

## Documentation & Governance

- [MIGRATION.md](./MIGRATION.md) — Upgrade guide
- [CHANGELOG.md](./CHANGELOG.md) — Release notes
- [NOTICE](./NOTICE) — Third-party emoji & artwork attributions
- [CONTRIBUTING.md](./CONTRIBUTING.md) · [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) · [SECURITY.md](./SECURITY.md)
- [LICENSE](./LICENSE) — MIT © HiAi
