---
name: hiai-ui-integration
description: Build Svelte 5 + Tailwind CSS v4 apps with @hiai-gg/hiai-ui and @hiai-gg/hiai-sdk v1.8.0 using 4-axis theming (11 styles), ThemeScope isolation, Studio/Discover/Hotspot/Directory/Travel kits, lazy emoji packs, shaped/glass flags, DocsMint.com editor, mobile chrome, and synced cookies/legal tabs.
---

# HiAi-UI & HiAi-SDK Integration Rules

1. **Brand Spelling**: Always write **`HiAi`** (lowercase trailing `i`) and **`HiAi-UI`** in prose and UI copy.
2. **Import Order (Root CSS)**:
   ```css
   @import "tailwindcss";
   @import "@hiai-gg/hiai-ui/styles/tokens.css";
   @import "@hiai-gg/hiai-ui/styles/all-styles.css";
   @import "@hiai-gg/hiai-ui/styles/palettes/core.css";
   @import "@hiai-gg/hiai-ui/styles/palettes/extended.css";
   ```
3. **Vite Optimizer**: Add `hiaiUi()` from `@hiai-gg/hiai-ui/vite` in `vite.config.ts` to keep dev cold-starts under 1s.
4. **4-Axis Theming + Scrollbar**: Wrap your root layout in `<ThemeProvider defaultMode="light" defaultStyle="hiai" defaultPalette="mint-canon" defaultFont="hiai" defaultScrollbar="default" loadGoogleFonts={true}>`. Never hardcode hex backgrounds on cards — use `--surface-bg`, `--surface-border`, `--surface-shadow`, and `.hiai-surface` / `.hiai-popover-surface`.
5. **Available Surface Styles (11)**: `hiai`, `glass`, `material`, `minimal`, `brutal`, `editorial`, `cyber`, `pop`, `chamfer`, `clay`, `wire`.
6. **Scrollbar Presets (5)**: `thin`, `default`, `bold`, `accent`, `hidden` via `data-scrollbar="..."`.
7. **Lazy Subpaths**: Import TipTap editor only from `@hiai-gg/hiai-ui/editor` (automatically syncs inline emojis & picker with active `emojiSet`), and load emoji packs lazily via `loadEmojiPack(id)` from `@hiai-gg/hiai-ui/emoji`. Use `@hiai-gg/hiai-ui/hotspot`, `./studio`, `./discover`, `./directory`, `./travel` for modular app kits, `@hiai-gg/hiai-ui/carousel` for universal carousels & menus, `@hiai-gg/hiai-ui/commerce` for products/services cards & detail views, and `@hiai-gg/hiai-ui/interactions` for swipe & keyboard helpers.
8. **RTL & Top 10 Languages**: Always set `<html lang={code} dir={getLanguageDir(code)}>` using `getLanguageDir` from `@hiai-gg/hiai-ui/flags` or `@hiai-gg/hiai-sdk`.
9. **Overlays & Dismissal**: Every `BottomSheet`, `MobileDrawer`, `CookieConsentBanner`, `CompareTray`, `FeedbackWindow`, and `AiAssistantWindow` must portal above sticky headers and provide an explicit close (`×`) button + `Escape` dismissal.
10. **Docs & Endpoints**:
    - Playground: `https://hiai.gg/ui/`
    - LLM Summary: `https://hiai.gg/ui/llms.txt`
    - JSON Manifest: `https://hiai.gg/ui/hiai-ui-manifest.json`
    - GitHub UI: `https://github.com/HiAi-gg/hiai-ui`
    - GitHub SDK: `https://github.com/HiAi-gg/hiai-sdk`
