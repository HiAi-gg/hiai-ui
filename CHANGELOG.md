# Changelog

All notable changes to @hiai-gg/hiai-ui will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.10.0] - 2026-12-27

### Added
- **`Pagination` (`@hiai-gg/hiai-ui`, `./admin`, `./content`, `./chrome`):** Accessible page navigation with smart ellipsis windowing, `aria-current="page"`, button callbacks (`onPageChange`) or SSR links (`buildHref`), `totalItems`/`pageSize` calculation, and optional summary text.
- **`StatusBadge` `label` prop:** Renders translated or human-friendly `label` text while resolving color styles from `status`.
- **Segment-boundary nav matching (`findActiveNavHref`, `normalizeNavPath`):** Exported from root and `./admin` so `/` matches only `/` and `/crm` never highlights `/crm-forms`.
- **`AdminSidebar` customization & tree-shaking:** Optional `iconMap`, `poweredByLabel`, `poweredByHref`, and `footer` snippet props.

### Fixed
- **`AdminSidebar`:** Longest path-segment active matching (`aria-current="page"`), removed `import * as Icons from 'lucide-svelte'` (tree-shakeable named imports only), and removed the hardcoded `"Powered by HiAi-Admin"` footer text.
- **`AdminHeader`:** Renders the mobile/sidebar toggle button (`[data-slot="sidebar-toggle"]`) when `onToggleSidebar` is passed, and raised breadcrumb separator contrast from `text-muted-foreground/50` to `text-muted-foreground`.
- **`ThemeToggle`:** No longer calls `applyTheme()` by default (no inline CSS variables overwriting active 4-axis styles/palettes); delegates to `ThemeProvider` context when present or toggles `.dark` / `data-mode` / `color-scheme` standalone.
- **`Sonner`:** Syncs toast theme dynamically with `ThemeProvider` / `document.documentElement` (`.dark` / `data-mode` via `MutationObserver`) instead of hardcoding `theme="system"`.
- **Dark `--destructive` contrast (`tokens.css`):** Updated dark `--destructive` to `oklch(0.7 0.17 25)` and `--destructive-foreground` to `oklch(0.18 0.03 25)`.

### Changed
- **Migration docs:** Clarified in `MIGRATION.md` that `HiAiEditor` is exported solely from `@hiai-gg/hiai-ui/editor` (not package root) to keep SSR and non-editor apps free of TipTap/ProseMirror.

## [1.9.0] - 2026-12-26

### Added
- **Upgraded `SeoHead` (`./chrome`):** Added `ogImage` (alias for `image`), `ogType`, `ogTitle`, `ogDescription`, `siteName`, `twitterCard`, and `twitterSite` with full backwards compatibility.
- **`ShareLinks` & `AnalyticsGtm` (`./chrome`):** Theme-reactive social share bar (X, Telegram, WhatsApp, Facebook, LinkedIn + Copy link) and consent-aware GTM loader synced to `readCookiePreferences` / `subscribeCookiePreferences`.
- **`SimpleSelect` & `.hiai-native-select` (root & `./components/ui/select/index`):** Single-line prop-driven wrapper over Bits UI Select (`value`, `options`, `label`, `placeholder`, `error`, `size`, `onValueChange`, `onchange`) plus optional `.hiai-native-select` token class.
- **Content primitives (`./content`):** `Chip`, `MetaLabel`, `MetaRow`, `Timeline`, and `ArticleGrid` (with skeletons, empty state, and pagination).
- **4-side `Sheet` (`./mobile`):** Accessible `top | bottom | left | right` slide-over using `.hiai-popover-surface`, `portal`, `focusTrap`, safe-area padding, backdrop click, and `Escape` close.
- **`SiteFooter` optional contact/social props:** Added optional `brand.contactEmail` and `socialLinks`.
- **`@hiai-gg/hiai-ui/auth` (new subpath):** Backend-agnostic `AuthSignInForm` and `AuthSignUpForm`.
- **`@hiai-gg/hiai-ui/sections` (new subpath):** 7 token-driven landing blocks — `HeroSection`, `FeatureGrid`, `PricingSection`, `CtaSection`, `StatsSection`, `TestimonialsSection`, and `ProblemSolutionSection`.

### Changed
- **Playground & Docs:** Added interactive `v1.9.0` showcases in `ControlsTab` and `CommerceTab`, updated `LegalApiTab` subpath catalog, manifests, OpenAPI, `llms.txt`, `README.md`, and `@webs/ui` migration table in `MIGRATION.md` (explicitly excluding legacy 48 site themes).

## [1.8.5] - 2026-12-26

### Fixed
- **Liquid Glass readability over scrolled text:** Raised frosted glass opacity & blur in two tiers (`--surface-bg` `70%`/`64%` for base cards; `--surface-elevated` `84%`/`82%` + `28px` blur for sticky bars, `MobileBottomDock`, menus, `AiAssistantWindow`, and `FeedbackWindow`; `88%` + `32px` blur for fullscreen AI), added crisp frosted backing to `input`, `textarea`, and `select-trigger` controls, raised `FeedbackWindow` `variant="glass"` to `bg-popover/85`, and brightened idle `carousel-menu-item` tabs (`76%`/`70%`).
- **Emoji Collections tabs style sync:** Added `data-slot="carousel-menu-item"` and `--surface-bg` / `--surface-border` tokens to the 7 Emoji Collections tab buttons in `EmojiFlagsTab` so they match all 11 surface styles.

## [1.8.4] - 2026-12-26

### Fixed
- **Surface style propagation (`glass` + all 11 styles):** Removed conflicting opaque Tailwind utility classes (`bg-popover`, `bg-background`, `shadow-2xl`, `shadow-xl`, `shadow-lg`, `border-border`) from `.hiai-popover-surface` overlays (`AiAssistantWindow`, `FeedbackWindow`, `DatePicker`, `DateRangePicker`, `DropdownMenu`, `Select`, `Popover`, `Combobox`, `HeaderNav`, `CookieConsentBanner`, `CartDrawer`) so Tailwind v4 utility layer no longer overrides `@layer components` surface rules.
- **Main selector bar & `CarouselMenu` style adaptation:** Added `.hiai-bar-surface` token class, `data-slot="workspace-bar"`, and `data-slot="carousel-menu-item"` across `CarouselMenu`, sticky playground header, Hero, `ThemeCustomizer`, and `/ui/legal` so switching to `glass`, `brutal`, `chamfer`, `clay`, `cyber`, `wire`, `pop`, `material`, `editorial`, or `minimal` transforms every surface consistently.

### Added
- **Complete upstream attributions & licenses:** Expanded `NOTICE` in both `@hiai-gg/hiai-ui` and `@hiai-gg/hiai-sdk` to cover Circle Flags (HatScripts, MIT), Natural Earth 110m (Public Domain / CC0), DocsMint.com + TipTap v3 + ProseMirror + lowlight + docx, Bits UI, shadcn-svelte, Lucide, svelte-sonner, Tailwind CSS v4, Google Fonts, HiAi-Sound, and Lark.Tours. Added live **Sources, Attributions & Upstream Licenses** card in `Legal & API` tab and credits in `Emoji & Flags` and `Map & Data`.

## [1.8.3] - 2026-12-26

### Added
- **`GeoBanner` (`@hiai-gg/hiai-ui/chrome` & `./commerce`):** Universal, prop-driven region / market / locale suggestion banner with optional inline `<Flag />`, BCP-47 `lang`, `accent` / `subtle` / `surface` variants, optional `localStorage` `storageKey`, `switchHref` (`<a>` vs `<button>`), `Escape` and `×` dismissal, and interactive Commerce playground showcase.

### Changed
- **Public `README.md` refresh:** Added live npm badge, quick links (npm, GitHub, Playground, Companion SDK), updated subpath exports table (`HeaderNav` mega-menu, `GeoBanner`, dual-mode `SearchBar`, `ScrollScene`), 6 Usage Rules, `build:playground` command, and synced all references to `v1.8.3`.

## [1.8.2] - 2026-12-26

### Added
- **Desktop Top Dropdown & Mega-Menu (`HeaderNav`):** Upgraded `HeaderNav` with single-column dropdowns (`children`), multi-column mega-menus (`groups`), hover-intent (`140ms`), keyboard navigation (`ArrowUp`/`ArrowDown`/`Escape`), RTL-safe alignment, and live showcase in both the playground top bar and `Mobile & AI` tab.
- **Clear npm, GitHub & Usage Rules on Playground:** Added direct package links (`npm UI`, `npm SDK`, `GitHub UI`, `GitHub SDK`, `Releases`, and AI/Agent rules) to the Hero and Legal/API tab, plus a dedicated **Packages, Links & Usage Rules** card (`#usage-rules`) on Overview with 6 concise integration rules and copyable install commands.
- **npm Metadata:** Added `bugs` and `keywords` fields to `package.json`.

### Fixed
- **Leaner npm tarball:** Excluded `dist/routes/` (28 internal playground route files) from the published library package via `"!dist/routes/"`.

## [1.8.1] - 2026-12-26

### Added
- **Dual-mode `SearchBar` (`mode="inline" | "modal"`):** Header search now supports both a clean modal trigger pill and a plain inline input (with a compact header toggle button on desktop and inside `MobileDrawer` on mobile, plus full-width second row on `< 640px` so `HiAi-UI` never truncates).
- **Uniform 7-pack + `native` rating aliases:** Semantic rating mappings (`angry`, `sad`, `thinking`, `neutral`, `smile`, `star_struck`, `heart_eyes`) added across all 7 built-in emoji packs (`sensa`, `emojitwo`, `fun-emoji`, `lark`, `dotto`, `iconic-drills`, `beedii`) and `DEFAULT_EMOJI_UNICODE`.

### Changed
- **`FeedbackWindow` rating faces:** Replaced hardcoded Unicode emojis with `<Emoji>` bound to the active theme emoji collection (normalized to `'sensa'` only if a custom pack is incomplete).
- **Cleaner UI chrome:** Removed inline keyboard shortcut hints/badges (`⌘K`, `?`, `Alt+1..9`, `↑↓ / Space + Arrows`, and `<kbd>` hints in `SearchModal`, Overview, `Studio Kits`, `Carousels`, `Commerce`, `Motion & Media`, `HotspotImage`, and `SplitPane`). Keyboard navigation continues to work and remains documented separately in `KeyboardShortcutsModal`.

## [1.8.0] - 2026-12-26

### Added
- **3 bold geometric surface styles (`11` total):** `chamfer` (Mech Chamfer), `clay` (Clay Morph), and `wire` (Blueprint Wire), alongside `hiai`, `glass`, `material`, `minimal`, `brutal`, `editorial`, `cyber`, and `pop`.
- **Isolated preview theming:** `ThemeScope` + `PortalTarget` context + iframe theme init helpers (`buildIframeThemeInitScript`, `applyThemeToIframe`).
- **Modular subpath kits:** `@hiai-gg/hiai-ui/hotspot` (`HotspotImage`), `./studio` (`TemplatePicker`, `SortableList`, `ViewportSwitcher`, `SectionInspector`, `SaveStatusIndicator`, `RevisionHistory`, `PublishErrorBanner`), `./discover` (`DiscoverCard`, `DevicePreviewGallery`), `./directory` (`ActiveFilterChips`, `DirectoryBusinessCard`, `DirectoryResourceCard`), and `./travel` (`TourCard`, `ItineraryTimeline`, `TourInquiryForm`).
- **Storefront v2 & privacy controls:** `StorefrontHeader`, `StorefrontHero`, `StorefrontCollection`, `ProductCard` v2 (`variant`, `offerUnavailable`, `affiliateDisclosure`, `favorite`), `PrivacyDataPanel`, and Clear/Delete Data drawer inside `AiAssistantWindow`.
- **World Map, Charts & Carousels (v1.5–v1.7):** Zero-dep `InteractiveMap` (Equal Earth, 3D Globe, Mercator, wheel zoom), `Sparkline`/`BarChart`/`DonutChart`/`AreaChart` (1:1 SVG, unclipped hover), universal `Carousel`/`MediaCarousel`/`CarouselMenu`, and unified 60-sticker Lark set (`Lark.Tours`).
- **DocsMint.com TipTap v3.35 editor & drag-and-drop:** Visual/Markdown/JSON modes with synced emoji packs, plus tilted white pencil **H** logo (`HiAiUiLogo`).
- **Motion & micro-interactions:** Focus-expanding `SearchBar` & `Input`, tactile button press/lift transitions, circular autoplay carousels with WCAG 2.2.2 pause/play toggle & progress bar, 3-layer native CSS Scroll-Driven `ParallaxBand`, 6-preset `Reveal`, and `ScrollScene` scroll-scrubbed reel/video.
- **Static playground build (`build:playground`):** Standalone `@sveltejs/adapter-static` export mounted cleanly at `/ui` (`https://hiai.gg/ui`).
- **Mobile polish:** `compactOnMobile` option on `LanguageSelector`, non-truncating `HiAi-UI` mobile header (`360px`/`390px`), `stackOnMobile` on `SplitPane`, responsive `ViewportSwitcher`, and immediate `--bottom-nav-offset` sync in `MobileBottomDock`.

### Fixed
- Full-row pointer/touch drag-and-drop in `SortableList` and `HotspotImage` (`window` listeners, 4px click-vs-drag threshold, `position: absolute` ghost immune to `backdrop-filter`).
- `DonutChart` hover ring clearance, `Sparkline`/`AreaChart` circular dot aspect ratio, `DatePicker`/`DateRangePicker` `Escape` dismissal, `360px`/`390px` horizontal overflow, and rapid theme-toggle view-transition error handling.
- Cleaned internal docs, added `hi@hiai.gg` security/conduct contact, and updated playground SEO/manifests to `1.8.0` and `11 styles`.

## [0.2.0] - 2026-12-12

- Move editor exports to the dedicated `/editor` entry so the root package loads in Vite SSR.
- Add the `/vite` helper, pin classification, and explicit primitive exports.

## [0.1.3] - 2026-08-29

### Fixed
- Stop importing `@fontsource-variable/inter` from `tokens.css`. Consumers resolve that package from their own tree; a nested `@import` from `dist/styles` failed Tailwind builds. `--font-sans` still names Inter Variable.

## [0.1.2] - 2026-08-29

### Added
- **Theme spread**: `runThemeSpread(apply, origin)` circular View Transition from a click. Chrome/Edge clip-reveal; Safari/Firefox and `prefers-reduced-motion` apply instantly. No DOM snapshot clone.
- **ThemeToggle** uses the spread helper from the pointer coordinates.
- **`--font-sans`** in `tokens.css` names Inter Variable so consumers share the product UI stack. Load `@fontsource-variable/inter` in the app stylesheet.

## [0.1.1] - 2026-07-09

### Added
- **Popover primitive**: New `components/ui/popover/` — accessible popover with trigger, content, and close actions; bits-ui v2 wrapper
- **Command primitive**: New `components/ui/command/` — accessible command palette with input, list, empty, group, heading, item, separator, viewport, loading states
- **Combobox primitive**: New `components/ui/combobox/` — accessible combobox with input, trigger, content, item, group, heading, viewport, separator, scroll buttons
- **ContextMenu primitive**: New `components/ui/context-menu/` — accessible right-click menu with item, group, sub-menu, checkbox, radio variants
- **Menubar primitive**: New `components/ui/menubar/` — accessible horizontal menu bar with nested menu layers, item, group, sub-menu, checkbox, radio variants
- **New JSDoc/API documentation**: Select and DropdownMenu index exports now include usage examples and type documentation
- **Playground demos**: Interactive demos for all new primitives on the test page
- **Component usage docs**: Markdown docs for Select, DropdownMenu, Popover, Command, Combobox, ContextMenu, Menubar in `docs/components/`
- **Test suite**: 42 tests across 5 test files including unit, integration, and a11y (axe-core) coverage for all primitives
- **Deep-path exports**: Each new primitive is exported under `./components/ui/<name>/index` for tree-shakeable consumption

### Changed
- **Export policy**: Primitives remain deep-path-only; no barrel export from package root

## [0.0.6] - 2026-06-27

### Added
- **Select primitive**: New `components/ui/select/` — accessible select with keyboard navigation and search filtering
- **Checkbox primitive**: New `components/ui/checkbox/` — form-ready checkbox with indeterminate state
- **RadioGroup primitive**: New `components/ui/radio-group/` — accessible radio group with keyboard navigation
- **Feedback/Subscribe form demos**: Interactive form examples added to the test page
- **OpenMoji icons**: 60 new SVG icons added to `static/icons/` for use across composites
- **DropdownMenu demo**: Interactive dropdown menu example added to the test page

### Fixed
- **Select item highlighting**: Fixed hover/focus highlight state and layout alignment for select items

## [0.0.9] - 2026-07-03

### Added
- **ui/skeleton primitive**: Standard pulse skeleton component and `SkeletonText` helper for multi-line layout placeholder
- **ui/sonner toast wrapper**: Wrapper around `svelte-sonner`'s Toaster, themed with design tokens, and imperative `toast` API export
- **SiteFooter**: Column-based adaptive footer layout with brand logo/name, links, and custom asideSlot

### Changed
- **SiteHeader**: Made `nav` optional, added `authSlot` and `mobileAuthSlot` snippet props replacing fallback controls when provided
- **EmptyState**: Added `actionHref` prop to support link-actions using native `<a>` tag with button classes

## [0.0.8] - 2026-07-03

- Internal releases and minor optimizations

## [0.0.7] - 2026-06-28

### Added
- **ChatWidget**: Floating AI chatbot with glassmorphic drawer, markdown parsing, localStorage persistence, dark/light theme
- **ConfirmDialog**: New confirmation dialog (shadcn Dialog-based, replaces ConfirmModal with requireReason, busy, variant props)
- **DatePicker**: Zero-dependency calendar date picker with CSS variable theming
- **ScrollToTop**: Floating scroll-to-top button with configurable scroll target
- **SearchBar**: Compact search input with clear button and callback API
- **LiveIndicator**: Animated online/offline status with CSS ping animation
- **AnsiText**: ANSI escape code renderer (wraps parseAnsi from lib/ansi.ts)
- **DocumentTitle**: Inline-edit document title with Enter-blur save and Escape-revert
- **LinkDialog**: Insert/edit link dialog for the editor (URL normalization, Enter-to-submit)
- **MarkdownToggle**: Raw markdown textarea editor with Tab-indent handler
- **Editor extensions**: editorExtensions and markdownToJson in lib/editor/
- **Chart utilities**: chart-utils.ts (Canvas2D: drawTimeSeriesChart, drawBarChart, drawDonutChart) and ansi.ts (ANSI parser) in lib/

### Fixed
- **Select value bug**: Empty selection when no children passed (Svelte 5 snippet compilation shadowing fix)
- **ChatWidget dark theme**: Replaced non-existent surface-*/slate-* classes with canonical hiai-ui tokens
- **ChatWidget positioning**: Moved to bottom-left to avoid conflict with ScrollToTop

### Changed
- **ConfirmModal deprecated**: Marked with @deprecated JSDoc; use ConfirmDialog instead
- **Package name**: @hiai-gg/hiai-ui consistent across all docs (resolved workspace vs npm scope confusion)

## [0.0.4] - 2026-06-21

### Fixed
- **Broken barrel import**: v0.0.3 `exports["."]` pointed to `./dist/index.{js,d.ts}` which did not exist in the published tarball. Consumers importing from `@hiai-gg/hiai-ui` received module-resolution errors. The root export now points to `./src/index.ts` (source-only model), aligning with the package's documented consumption contract.
- **Restore StatusBadge statuses**: Re-add `provisioning`, `ready`, `running` status styles that were dropped from the local source between v0.0.3 npm release and now.
- **Restore ConfirmModal a11y**: Re-add Escape-key handler and `role="button"` backdrop close behavior that was removed during local refactoring.
- **Restore AdminSidebar auto-version**: Sidebar version label now reads from `package.json` (`v{pkg.version}`) instead of a hardcoded string.

### Added
- **TipexEditor and EditorToolbar** are now re-exported from the barrel so consumers can import directly from `@hiai-gg/hiai-ui` (previously deep-path only).

## [0.0.3] - 2026-06-19

- Initial public release of `@hiai-gg/hiai-ui` (renamed from `@hiai/ui`)
- 10 composites: AdminSidebar, AdminHeader, StatsCard, StatusBadge, ConfirmModal, ThemeToggle, DataTable, PageHeader, EmptyState, SettingsForm
- 10 shadcn-svelte primitives: Button, Card, Input, Badge, Dialog, DropdownMenu, Label, Switch, Tabs, Textarea
- tokens.css: :root/.dark/.theme-observe/@theme layers
- OIDC trusted publishing via GitHub Actions

## [0.0.2] - 2026-06-19

- Remove TipexEditor and EditorToolbar
- Fix Button component duality (merge index.svelte into button.svelte)
- Fix Badge export pattern consistency
- Fix naming conventions (PascalCase composites, standard primitives export)
- Security audit — add .gitignore, LICENSE
- Rename package from @hiai/ui to @hiai-gg/hiai-ui
- Adopt OIDC trusted publishing
- Translate all documentation to English

## [0.0.1] - 2026-06-18

- Initial release
- 10 composites: AdminSidebar, AdminHeader, StatsCard, StatusBadge, ConfirmModal, ThemeToggle, DataTable, PageHeader, EmptyState, SettingsForm
- 10 shadcn-svelte primitives: Button, Card, Input, Badge, Dialog, DropdownMenu, Label, Switch, Tabs, Textarea
- tokens.css: :root/.dark/.theme-observe/@theme layers
- README consumption contract
