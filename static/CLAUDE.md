# HiAi-UI & HiAi-SDK — Claude Rules (`CLAUDE.md`)

Drop this file into your repository root for **Claude Code**, or upload it to **Claude Projects** / **Claude Desktop**.

## Ecosystem & Naming
- Always write **`HiAi`** (lowercase trailing `i`) and **`HiAi-UI`** in prose, headings, and UI copy.
- UI library: `@hiai-gg/hiai-ui` (Svelte 5 + Tailwind CSS v4 + Bits UI).
- SDK library: `@hiai-gg/hiai-sdk` (TypeScript 6; root/machine/contract/contracts/testing are pure TS; `/client` expects browser globals unless polyfilled; `/server` is Node/Bun only).

## Required Integration Order
```css
@import "tailwindcss";
@import "@hiai-gg/hiai-ui/styles/tokens.css";
@import "@hiai-gg/hiai-ui/styles/all-styles.css";
@import "@hiai-gg/hiai-ui/styles/palettes/core.css";
@import "@hiai-gg/hiai-ui/styles/palettes/extended.css";
@import "@hiai-gg/hiai-ui/styles/fonts.css";
```

- Register `hiaiUi()` from `@hiai-gg/hiai-ui/vite` in `vite.config.ts`.
- Never hardcode card hex colors; use `.hiai-surface`, `.hiai-popover-surface`, `--surface-bg`, `--surface-border`, `--surface-shadow`.
- Wrap root layout in `<ThemeProvider defaultMode="light" defaultStyle="hiai" defaultPalette="mint-canon" defaultFont="hiai" defaultScrollbar="default" loadGoogleFonts={true}>`.
- Bottom mobile navigation: `MobileBottomDock` supports `variant="scrollable"`, `variant="bar"`, and `variant="floating-icons"` (plus `dismissible={true}`).
- Every modal, sheet, drawer, tray, and cookie banner must include an explicit close (`×`) button and `Escape` dismissal.
- Keep TipTap editor in lazy subpath `@hiai-gg/hiai-ui/editor` (emoji picker & inline `HiAiEmoji` nodes sync automatically with active `emojiSet`).
- Use `<ThemeScope>` from `@hiai-gg/hiai-ui/theme` for isolated embedded previews so preview styles never mutate the host page or sibling previews.
- Surface styles (11): `hiai`, `glass`, `material`, `minimal`, `brutal`, `editorial`, `cyber`, `pop`, `chamfer`, `clay`, `wire`.
- Studio/Discover/Hotspot/Directory/Travel kits: import from `@hiai-gg/hiai-ui/studio`, `./discover`, `./hotspot`, `./directory`, and `./travel`.
- Carousels & carousel menus: import from `@hiai-gg/hiai-ui/carousel`.
- Interactive world map & 3D globe: import from `@hiai-gg/hiai-ui/map` (contracts/math in `@hiai-gg/hiai-sdk/geo`).
- Charts & analytics: import from `@hiai-gg/hiai-ui/charts`.
- Touch swipe & keyboard helpers: import from `@hiai-gg/hiai-ui/interactions`.
- Expanded products & services (`ProductCard`, `ServiceCard`, `ProductDetail`, `ServiceDetail`): import from `@hiai-gg/hiai-ui/commerce`.
- Keep emoji packs lazy via `loadEmojiPack(id)` from `@hiai-gg/hiai-ui/emoji`.

## Claude Desktop / Claude Code MCP Config (`.mcp.json`)
```json
{
  "mcpServers": {
    "hiai-ui-docs": {
      "type": "http",
      "url": "https://your-mcp-host.example.com/mcp"
    }
  }
}
```

## Live Specs
- Manifest JSON: `https://hiai.gg/ui/hiai-ui-manifest.json`
- W3C Design Tokens: `https://hiai.gg/ui/design-tokens.json`
- OpenAPI 3.1: `https://hiai.gg/ui/openapi.json`
- LLM Summary: `https://hiai.gg/ui/llms.txt`
- Agent Skill: `https://hiai.gg/ui/SKILL.md`
- Gemini Rules: `https://hiai.gg/ui/GEMINI.md`
