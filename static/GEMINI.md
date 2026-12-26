# HiAi-UI & HiAi-SDK — Gemini Context & Rules (`GEMINI.md`)

Drop this file into your project root for **Google Gemini CLI**, **Antigravity**, or pass it as `system_instruction` in the **Gemini API** (`@google/genai`).

## Core Rules
- Brand spelling: always write **`HiAi`** (lowercase trailing `i`) and **`HiAi-UI`** in prose and UI copy.
- Packages: `@hiai-gg/hiai-ui` (Svelte 5 + Tailwind CSS v4 + Bits UI) and `@hiai-gg/hiai-sdk` (zero-Svelte TypeScript 6).
- CSS import order in root stylesheet:
  1. `@import "tailwindcss";`
  2. `@import "@hiai-gg/hiai-ui/styles/tokens.css";`
  3. `@import "@hiai-gg/hiai-ui/styles/all-styles.css";`
  4. `@import "@hiai-gg/hiai-ui/styles/palettes/core.css";`
  5. `@import "@hiai-gg/hiai-ui/styles/palettes/extended.css";`
  6. `@import "@hiai-gg/hiai-ui/styles/fonts.css";`
- Always add `hiaiUi()` from `@hiai-gg/hiai-ui/vite` inside `vite.config.ts` to keep dev cold-starts under 1s.
- Use 4-axis + scrollbar attributes on `<html>`: `data-mode`, `data-style` (`hiai|glass|material|minimal|brutal|editorial|cyber|pop|chamfer|clay|wire`), `data-palette` (38 WCAG AA palettes / 76 schemes), `data-font` (13 presets), `data-scrollbar` (`thin|default|bold|accent|hidden`). Use `<ThemeScope>` for isolated embedded previews.
- Studio, Discover, Hotspot, Directory & Travel kits live in `@hiai-gg/hiai-ui/studio`, `./discover`, `./hotspot`, `./directory`, and `./travel`.
- Universal carousels & menus live in `@hiai-gg/hiai-ui/carousel`; touch swipe, roving tabindex, focus trap & shortcuts live in `@hiai-gg/hiai-ui/interactions`.
- Zero-dep world map & 3D globe live in `@hiai-gg/hiai-ui/map` (matching Zod schemas & geodesic math in `@hiai-gg/hiai-sdk/geo`); SVG charts live in `@hiai-gg/hiai-ui/charts`.
- Full product & service cards/details (`ProductCard`, `ServiceCard`, `ProductDetail`, `ServiceDetail`, `CartDrawer`, `ComparisonMatrix`) live in `@hiai-gg/hiai-ui/commerce`.
- Always import the rich-text editor lazily from `@hiai-gg/hiai-ui/editor` and emoji packs lazily via `loadEmojiPack(id)` from `@hiai-gg/hiai-ui/emoji`.
- Native Mobile apps (SwiftUI, Kotlin Compose, Flutter, React Native) consume `https://hiai.gg/ui/design-tokens.json`. Hybrid apps (Capacitor / Tauri Mobile) consume `@hiai-gg/hiai-ui` directly.

## Machine-Readable Endpoints
- Manifest: `https://hiai.gg/ui/hiai-ui-manifest.json`
- W3C Design Tokens: `https://hiai.gg/ui/design-tokens.json`
- OpenAPI 3.1: `https://hiai.gg/ui/openapi.json`
- LLM Summary: `https://hiai.gg/ui/llms.txt`
- Agent Skill: `https://hiai.gg/ui/SKILL.md`
- Claude Rules: `https://hiai.gg/ui/CLAUDE.md`

## Gemini API (`@google/genai`) Quick Start
```ts
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const systemInstruction = await fetch('https://hiai.gg/ui/GEMINI.md').then((r) => r.text());

const response = await ai.interactions.create({
  model: 'gemini-2.5-flash',
  input: 'Build a Svelte 5 pricing card with HiAi-UI tokens and Liquid Glass style.',
  system_instruction: systemInstruction,
  tools: [
    {
      type: 'mcp_server',
      name: 'hiai_ui_docs',
      url: 'https://your-mcp-host.example.com/mcp',
    },
  ],
});
```
