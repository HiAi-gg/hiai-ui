# `@hiai-gg/hiai-ui/editor`

Production TipTap v3 WYSIWYG + Markdown editor extracted from [DocsMint](https://docsmint.com).

## Entry points

- `@hiai-gg/hiai-ui/editor` — core editor (`HiAiEditor`, `CompactEditor`, `EditorToolbar`, `LinkDialog`, `MarkdownToggle`, `JsonToggle`, TipTap extensions, Markdown roundtrip & paste parser, sanitizer, autosave, scroll-top dock contract, EN/PT/RU labels, Extension Host API).
- `@hiai-gg/hiai-ui/editor/collab` — optional Yjs collaboration helper.
- `@hiai-gg/hiai-ui/editor/export` — optional DOCX, Markdown, and printable HTML export utilities.

All TipTap, ProseMirror, lowlight, Yjs, and DOCX packages are **optional peerDependencies** so sites without an editor install zero editor weight.
