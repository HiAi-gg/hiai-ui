/**
 * @hiai-gg/hiai-ui/editor — HiAiEmoji TipTap Inline Node Extension
 * Renders inline emojis using the currently selected HiAi-UI emoji pack
 * (Sensa, EmojiTwo 3D, Lark 60, Dotto Pixel, Fun Emoji, Iconic Drills, Beedii, or native).
 * Changing the active pack dynamically re-renders every node inside the editor,
 * while Markdown export stays clean & portable (Unicode char or :shortcode:).
 */
import { mergeAttributes, Node } from '@tiptap/core';
import {
	getEmojiSet,
	hasEmojiSet,
	subscribeEmojiRegistry,
} from '../../emoji/registry.js';
import { isBuiltInEmojiPack, loadEmojiPack } from '../../emoji/packs/loaders.js';

const packListeners = new Set<() => void>();

export function subscribeEditorEmojiPack(fn: () => void): () => void {
	packListeners.add(fn);
	return () => {
		packListeners.delete(fn);
	};
}

export function notifyEditorEmojiPackChange(): void {
	for (const fn of packListeners) fn();
}

export interface HiAiEmojiOptions {
	getActivePack: () => string;
}

export const HiAiEmoji = Node.create<HiAiEmojiOptions>({
	name: 'hiaiEmoji',
	group: 'inline',
	inline: true,
	atom: true,
	selectable: true,

	addOptions() {
		return {
			getActivePack: () => 'sensa',
		};
	},

	addAttributes() {
		return {
			name: {
				default: '',
				parseHTML: (el) => el.getAttribute('data-emoji-name') ?? '',
			},
			pack: {
				default: null,
				parseHTML: (el) => {
					const raw = el.getAttribute('data-emoji-pack');
					return raw && raw.length > 0 ? raw : null;
				},
			},
			char: {
				default: '',
				parseHTML: (el) => el.getAttribute('data-emoji-char') ?? el.textContent ?? '',
			},
			label: {
				default: '',
				parseHTML: (el) => el.getAttribute('data-emoji-label') ?? '',
			},
		};
	},

	parseHTML() {
		return [{ tag: 'span[data-hiai-emoji]' }];
	},

	renderHTML({ node, HTMLAttributes }) {
		const fallback = (node.attrs.char as string) || `:${node.attrs.name as string}:`;
		return [
			'span',
			mergeAttributes(HTMLAttributes, {
				'data-hiai-emoji': '',
				'data-emoji-name': node.attrs.name ?? '',
				'data-emoji-pack': node.attrs.pack ?? '',
				'data-emoji-char': node.attrs.char ?? '',
				'data-emoji-label': node.attrs.label ?? '',
				class: 'hiai-editor-emoji',
			}),
			fallback,
		];
	},

	renderMarkdown: (node) => {
		const attrs = node?.attrs ?? {};
		const ch = typeof attrs.char === 'string' && attrs.char.length > 0 ? attrs.char : '';
		if (ch) return ch;
		return typeof attrs.name === 'string' && attrs.name.length > 0 ? `:${attrs.name}:` : '';
	},

	addNodeView() {
		const getActivePack = this.options.getActivePack;
		return ({ node: initialNode }) => {
			let currentNode = initialNode;
			const dom = document.createElement('span');
			dom.className = 'hiai-editor-emoji';
			dom.setAttribute('data-hiai-emoji', '');
			dom.setAttribute('contenteditable', 'false');

			function render() {
				const attrs = currentNode.attrs ?? {};
				const name = String(attrs.name || attrs.char || '');
				const explicitPack = typeof attrs.pack === 'string' && attrs.pack.length > 0 ? attrs.pack : null;
				const packId = explicitPack || getActivePack() || 'sensa';
				const label = String(attrs.label || name);
				const fallbackChar = String(attrs.char || name);

				dom.setAttribute('data-emoji-name', name);
				dom.setAttribute('data-emoji-pack', explicitPack ?? '');
				dom.setAttribute('data-emoji-char', fallbackChar);
				dom.setAttribute('data-emoji-label', label);
				dom.setAttribute('title', `${label} (${packId})`);
				dom.setAttribute('aria-label', label);
				dom.setAttribute('role', 'img');
				dom.classList.remove('hiai-editor-emoji-pixelated');

				if (packId !== 'native' && isBuiltInEmojiPack(packId) && !hasEmojiSet(packId)) {
					void loadEmojiPack(packId);
				}

				const descriptor = getEmojiSet(packId).resolve(name || fallbackChar);
				dom.innerHTML = '';

				if (descriptor.type === 'img') {
					const img = document.createElement('img');
					img.src = descriptor.src;
					img.alt = label;
					img.loading = 'lazy';
					img.decoding = 'async';
					img.draggable = false;
					if (descriptor.pixelated) dom.classList.add('hiai-editor-emoji-pixelated');
					dom.appendChild(img);
				} else if (descriptor.type === 'svg') {
					if (descriptor.pixelated) dom.classList.add('hiai-editor-emoji-pixelated');
					dom.innerHTML = descriptor.html;
				} else if (descriptor.type === 'font-glyph') {
					const span = document.createElement('span');
					span.style.fontFamily = `'${descriptor.fontFamily}', sans-serif`;
					span.style.lineHeight = '1';
					span.textContent = descriptor.char;
					dom.appendChild(span);
				} else if (descriptor.type === 'unicode') {
					dom.textContent = descriptor.char;
				} else {
					dom.textContent = fallbackChar;
				}
			}

			render();
			const unsubReg = subscribeEmojiRegistry(render);
			const unsubPack = subscribeEditorEmojiPack(render);

			return {
				dom,
				update(updatedNode) {
					if (updatedNode.type.name !== 'hiaiEmoji') return false;
					currentNode = updatedNode;
					render();
					return true;
				},
				destroy() {
					unsubReg();
					unsubPack();
				},
			};
		};
	},
});
