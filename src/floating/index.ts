export {
	default as FloatingDock,
	getFloatingDockPosition,
	type FloatingDockPosition,
} from './FloatingDock.svelte';
export {
	default as FloatingContacts,
	type FloatingActionItem,
	type ContactChannel,
} from './FloatingContacts.svelte';
export { default as ScrollToTop } from './ScrollToTop.svelte';
export { default as CompareTray, type CompareItem } from './CompareTray.svelte';
export { default as ChatWidget } from '../components/ChatWidget.svelte';
export { default as FeedbackWindow } from './FeedbackWindow.svelte';
export { default as AiAssistantWindow } from './AiAssistantWindow.svelte';
export {
	parseMarkdownBlocks,
	renderSafeInlineMarkdown,
	escapeHtml,
	type MarkdownBlock,
} from './ai-markdown.js';
export type {
	WindowPresentationMode,
	FeedbackCategory,
	FeedbackPayload,
	AiCitation,
	AiMessage,
	AiAssistantReply,
} from './types.js';
