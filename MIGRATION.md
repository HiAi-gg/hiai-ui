# `@hiai-gg/hiai-ui` Migration Guide (v1.0)

## From `@hiai-gg/hiai-ui` v0.2.x → v1.0

1. **Zero breaking subpath changes:** `.`, `./components/*`, `./stores/*`, `./lib/*`, `./styles/*`, `./editor`, `./vite` remain available.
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

## From `@webs/ui` → `@hiai-gg/hiai-ui`

1. Import `@hiai-gg/hiai-ui/styles/compat-webs.css` during incremental migration so legacy `--color-*` variables resolve automatically to the canonical tokens.
2. Map component imports:
   - `ThemeProvider` / `ColorModeToggle` / `ThemeSelect` → `@hiai-gg/hiai-ui/theme` (`ThemeProvider`, `ThemeModeToggle`, `ThemeCustomizer`)
   - `FloatingActionsWidget` → `@hiai-gg/hiai-ui/floating` (`FloatingDock`, `FloatingContacts`, `ScrollToTop`)
   - `PwaWindowDrawer` / `MobileDock` → `@hiai-gg/hiai-ui/mobile` (`MobileBottomDock`, `BottomSheet`, `MobileDrawer`)
   - `CookieConsentBanner` / `SeoHead` / `ReadingProgress` → `@hiai-gg/hiai-ui/chrome`
   - `Flag` → `@hiai-gg/hiai-ui/flags`
   - `Emoji` → `@hiai-gg/hiai-ui/emoji` (register your chosen pack via `registerEmojiSet`)
   - `ProductCard` / `CompareButton` / `BookmarkButton` → `@hiai-gg/hiai-ui/commerce`
   - `TickerStrip` / `LeadStory` / `ProvenanceNote` → `@hiai-gg/hiai-ui/content`
   - `Reveal` → `@hiai-gg/hiai-ui/motion`
   - `GlowBlobs` → `@hiai-gg/hiai-ui/fx`
3. Replace `@webs/ui` with `@hiai-gg/hiai-ui` in `package.json`, verify `svelte-check` + tests, then remove `compat-webs.css` once local CSS uses canonical `--background`, `--card`, `--foreground`, `--primary`, `--border`.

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
