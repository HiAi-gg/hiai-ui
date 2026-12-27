# `@hiai-gg/hiai-ui` Migration Guide (v1.0)

## From `@hiai-gg/hiai-ui` v0.2.x → v1.0

1. **Zero breaking subpath changes:** `.`, `./components/*`, `./stores/*`, `./lib/*`, `./styles/*`, `./editor`, `./vite` remain available.
   - **Editor import path:** `HiAiEditor` is **no longer exported from the package root** (`@hiai-gg/hiai-ui`). Import it from **`@hiai-gg/hiai-ui/editor`** so non-editor apps and SSR routes do not load TipTap or ProseMirror.
2. **Optional editor dependencies:** TipTap, ProseMirror, lowlight, Yjs, and DOCX are now **optional `peerDependencies`**. Apps that do not import `@hiai-gg/hiai-ui/editor` no longer install TipTap.
3. **4-axis theming:** Add styles, palettes, and fonts in your root `app.css`:
   ```css
   @import "tailwindcss";
   @import "@hiai-gg/hiai-ui/styles/tokens.css";
   @import "@hiai-gg/hiai-ui/styles/all-styles.css";
   @import "@hiai-gg/hiai-ui/styles/palettes/core.css";
   @import "@hiai-gg/hiai-ui/styles/fonts.css";
   ```
4. **Zero-FOUC init:** Inject `buildThemeInitScript()` from `@hiai-gg/hiai-ui/theme` inside `app.html` `<head>`.

## From `@webs/ui` → `@hiai-gg/hiai-ui@1.9.0`

Legacy 48 `@webs/ui` themes are **intentionally not ported** — adopt HiAi-UI's **11 surface styles × 38 WCAG AA dual-mode palettes (76 schemes)** directly.

| `@webs/ui` | `@hiai-gg/hiai-ui@1.9.0` |
|---|---|
| `ThemeProvider`, `ColorModeToggle`, `ThemeSelect` | `@hiai-gg/hiai-ui/theme` (`ThemeProvider`, `ThemeModeToggle`, `ThemeCustomizer`, `ThemeScope`) |
| `SeoHead` | `@hiai-gg/hiai-ui/chrome` (`SeoHead` — now includes `ogType`, `ogSiteName`/`siteName`, `ogImage`, `twitterCard`, `twitterSite`) |
| `Select` / raw `<select>` | `SimpleSelect` (`@hiai-gg/hiai-ui` or `./components/ui/select/index`) or `.hiai-native-select` class |
| `AuthSignInForm`, `AuthSignUpForm` | `@hiai-gg/hiai-ui/auth` |
| `Hero`, `Features`, `Pricing`, `CTA`, `Stats`, `Testimonials`, `ProblemSolution` | `@hiai-gg/hiai-ui/sections` |
| `Chip`, `MetaLabel`, `MetaRow`, `Timeline`, `ArticleGrid` | `@hiai-gg/hiai-ui/content` |
| `Sheet` | `@hiai-gg/hiai-ui/mobile` (`Sheet` — `top` / `right` / `bottom` / `left`) |
| `ShareLinks`, `AnalyticsGtm`, `CookieConsentBanner`, `ReadingProgress` | `@hiai-gg/hiai-ui/chrome` |
| `SiteFooterBar` | `SiteFooter` (`@hiai-gg/hiai-ui`, with optional `brand.contactEmail` & `socialLinks`) |
| `FloatingActionsWidget` | `@hiai-gg/hiai-ui/floating` (`FloatingDock`, `FloatingContacts`, `ScrollToTop`) |
| `PwaWindowDrawer` / `MobileDock` | `@hiai-gg/hiai-ui/mobile` (`MobileBottomDock`, `BottomSheet`, `MobileDrawer`) |
| `Flag` / `Emoji` | `@hiai-gg/hiai-ui/flags` / `@hiai-gg/hiai-ui/emoji` |
| `ProductCard`, `CompareButton`, `BookmarkButton` | `@hiai-gg/hiai-ui/commerce` |
| `Reveal` / `GlowBlobs` | `@hiai-gg/hiai-ui/motion` / `@hiai-gg/hiai-ui/fx` |

Keep only app-specific glue (brand wordmark, route-level `PublicPage` shell, and app-specific CMS block schemas) inside your consuming app. Remove `@webs/ui` and `compat-webs.css` once local CSS uses canonical `--background`, `--card`, `--foreground`, `--primary`, `--border`.

## Upgrading to `v1.10.0`

- **`AdminSidebar`:** No longer bundles `import * as Icons from 'lucide-svelte'` or prints `"Powered by HiAi-Admin"` by default. Pass icon components directly on `NavItem.icon`, or pass `iconMap` for string keys. Pass both `poweredByLabel` and `poweredByHref` only if you want a footer attribution link. Active matching now uses longest segment boundary (`findActiveNavHref`).
- **`AdminHeader`:** Passing `onToggleSidebar` now automatically renders the `[data-slot="sidebar-toggle"]` menu button (customize via `sidebarToggleLabel` / `sidebarToggleClass`). Breadcrumb separator uses full-contrast `text-muted-foreground`.
- **`ThemeToggle`:** No longer writes inline palette variables via `applyTheme()` by default (opt back in explicitly with `applyInlineTheme={true}`).
- **`Sonner`:** Automatically tracks `ThemeProvider` / `html.dark` / `data-mode` instead of hardcoding `theme="system"` (override with `theme="light" | "dark" | "system"`).
- **`StatusBadge`:** Pass `label` to show translated or friendly text while preserving `status`-based styling.
- **`Pagination`:** Import from `@hiai-gg/hiai-ui`, `./admin`, `./content`, or `./chrome` (supports `onPageChange` buttons or SSR `buildHref` links).

## Pluggable Emoji Sets

No emoji artwork packs are bundled in v1. Attach any future pack in 5 lines:

```ts
import { registerEmojiSet, createUrlEmojiSet } from '@hiai-gg/hiai-ui/emoji';

registerEmojiSet(
  createUrlEmojiSet({
    id: 'my-emoji-pack',
    label: 'My Emoji Pack',
    baseUrl: '/assets/emoji',
    ext: 'svg',
    map: { rocket: '1f680', sparkles: '2728' },
  }),
);
```

## Animated Icons (`@jis3r/icons`)

For animated Lucide icons in Svelte 5 (MIT, zero dependencies), install `@jis3r/icons` optionally and pass any icon component to `<Icon icon={Bell} animated={active} />` from `@hiai-gg/hiai-ui/icons`.

## Editor Extraction Attribution

The `@hiai-gg/hiai-ui/editor` engine is extracted from [DocsMint](https://docsmint.com).
