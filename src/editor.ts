// Editor surface — NOT on the main barrel. Import from `@hiai-gg/hiai-ui/editor`
// so consumers without TipTap/ProseMirror never load the editor graph.
// Production engine extracted from DocsMint (https://docsmint.com).

export { default as HiAiEditor } from "./components/editor/HiAiEditor.svelte";
export { default as EditorToolbar } from "./components/editor/EditorToolbar.svelte";
export { default as LinkDialog } from "./components/editor/LinkDialog.svelte";
export { default as MarkdownToggle } from "./components/editor/MarkdownToggle.svelte";
export { default as JsonToggle } from "./editor/components/JsonToggle.svelte";

// Existing 0.2.0 compatible helpers
export {
	getEditorExtensions,
	editorExtensions,
} from "./lib/editor/editorExtensions.js";
export {
	HiAiEmoji,
	notifyEditorEmojiPackChange,
	subscribeEditorEmojiPack,
} from "./lib/editor/emojiExtension.js";
export { markdownToJson, type EditorOutput } from "./lib/editor/markdown.js";

// Extracted DocsMint production engine utilities
export {
	editorExtensions as docsmintEditorExtensions,
	TextAlignHeading,
	TextAlignParagraph,
} from "./editor/engine/editorExtensions.js";
export {
	markdownToJson as docsmintMarkdownToJson,
} from "./editor/engine/markdown.js";
export {
	parseEditorPasteMarkdown,
	serializeEditorPasteMarkdown,
	looksLikeMarkdownPaste,
} from "./editor/engine/markdown-paste.js";
export {
	LARGE_MARKDOWN_THRESHOLD,
	shouldDeferMarkdownParsing,
} from "./editor/engine/large-markdown.js";
export {
	sanitizeEditorContent,
	isSafeEditorImageSource,
	emojiGlyphFromImageAttrs,
	removeUnavailableAttachmentImages,
} from "./editor/engine/editor-content-sanitizer.js";
export {
	createDocumentAutosave,
	type AutosaveStatus,
} from "./editor/engine/document-autosave.js";
export {
	renderSharedDocument,
	markMarkdownTaskItems,
	sharedAttachmentHeaders,
	hydrateSharedAttachmentImages,
	waitForSharedDocumentImages,
	type ProseMirrorNode,
	type ProseMirrorDoc,
} from "./editor/engine/shared-document.js";
export {
	DEFAULT_SCROLL_TOP_GAP_PX,
	DEFAULT_SCROLL_TOP_BUTTON_SIZE_PX,
	computeScrollTopDockBottom,
	installEditorScrollTopDock,
} from "./editor/engine/editor-scroll-top-dock.js";

// i18n (Top 10 world languages) & Extension Host API
export {
	EDITOR_LABELS_EN,
	EDITOR_LABELS_PT,
	EDITOR_LABELS_RU,
	EDITOR_LABELS_ES,
	EDITOR_LABELS_FR,
	EDITOR_LABELS_ZH,
	EDITOR_LABELS_HI,
	EDITOR_LABELS_AR,
	EDITOR_LABELS_BN,
	EDITOR_LABELS_ID,
	resolveEditorLabels,
	type EditorLabels,
	type EditorLocale,
} from "./editor/i18n.js";
export type {
	EditorPreset,
	EditorImageUploadResult,
	EditorSlashCommand,
	EditorBubbleAction,
	EditorExtraTab,
	EditorHostConfig,
} from "./editor/extension-host.js";
