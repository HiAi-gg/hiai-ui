/**
 * @hiai-gg/hiai-ui/editor — Extension Host API
 *
 * Extracted from DocsMint (https://docsmint.com) so DocsMint Cloud and other apps can
 * attach AI sidebars, custom tabs, slash commands, bubble actions, and image upload
 * handlers without coupling SaaS logic into the OSS UI library.
 */
import type { Snippet } from 'svelte';
import type { Editor } from '@tiptap/core';

export type EditorPreset = 'minimal' | 'standard' | 'full';

export interface EditorImageUploadResult {
	url: string;
	alt?: string;
}

export interface EditorSlashCommand {
	id: string;
	label: string;
	description?: string;
	keywords?: ReadonlyArray<string>;
	run: (editor: Editor) => void;
}

export interface EditorBubbleAction {
	id: string;
	label: string;
	active?: (editor: Editor) => boolean;
	run: (editor: Editor) => void;
}

export interface EditorExtraTab {
	id: string;
	label: string;
	render: Snippet<[{ editor: Editor | null }]>;
}

export interface EditorHostConfig {
	preset?: EditorPreset;
	onImageUpload?: (file: File) => Promise<EditorImageUploadResult>;
	onSelectionAction?: (selectionText: string, editor: Editor) => void;
	slashCommands?: ReadonlyArray<EditorSlashCommand>;
	bubbleMenuActions?: ReadonlyArray<EditorBubbleAction>;
	extraTabs?: ReadonlyArray<EditorExtraTab>;
	toolbarEndSlot?: Snippet<[{ editor: Editor | null }]>;
}
