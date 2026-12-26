/**
 * XSS-safe structured Markdown parser for AiAssistantWindow.
 * Never outputs raw unescaped HTML from user/LLM text.
 */
export type MarkdownBlock =
	| { type: 'code'; lang: string; code: string }
	| { type: 'heading'; level: 2 | 3; text: string }
	| { type: 'quote'; text: string }
	| { type: 'ul'; items: string[] }
	| { type: 'ol'; items: string[] }
	| { type: 'paragraph'; text: string };

export function parseMarkdownBlocks(raw: string): MarkdownBlock[] {
	const blocks: MarkdownBlock[] = [];
	const lines = (raw || '').replace(/\r\n/g, '\n').split('\n');
	let i = 0;

	while (i < lines.length) {
		const line = lines[i];

		// Fenced code block ```lang
		if (line.trimStart().startsWith('```')) {
			const lang = line.trimStart().slice(3).trim() || 'text';
			const buf: string[] = [];
			i += 1;
			while (i < lines.length && !lines[i].trimStart().startsWith('```')) {
				buf.push(lines[i]);
				i += 1;
			}
			i += 1; // skip closing fence
			blocks.push({ type: 'code', lang, code: buf.join('\n') });
			continue;
		}

		// Blank line
		if (!line.trim()) {
			i += 1;
			continue;
		}

		// Headings
		if (line.startsWith('### ')) {
			blocks.push({ type: 'heading', level: 3, text: line.slice(4).trim() });
			i += 1;
			continue;
		}
		if (line.startsWith('## ') || line.startsWith('# ')) {
			blocks.push({ type: 'heading', level: 2, text: line.replace(/^#{1,2}\s+/, '').trim() });
			i += 1;
			continue;
		}

		// Blockquote
		if (line.startsWith('> ')) {
			const qLines: string[] = [];
			while (i < lines.length && lines[i].startsWith('> ')) {
				qLines.push(lines[i].slice(2));
				i += 1;
			}
			blocks.push({ type: 'quote', text: qLines.join(' ').trim() });
			continue;
		}

		// Unordered list
		if (/^\s*[-*]\s+/.test(line)) {
			const items: string[] = [];
			while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
				items.push(lines[i].replace(/^\s*[-*]\s+/, '').trim());
				i += 1;
			}
			blocks.push({ type: 'ul', items });
			continue;
		}

		// Ordered list
		if (/^\s*\d+\.\s+/.test(line)) {
			const items: string[] = [];
			while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
				items.push(lines[i].replace(/^\s*\d+\.\s+/, '').trim());
				i += 1;
			}
			blocks.push({ type: 'ol', items });
			continue;
		}

		// Paragraph
		const pLines: string[] = [];
		while (
			i < lines.length &&
			lines[i].trim() &&
			!lines[i].trimStart().startsWith('```') &&
			!lines[i].startsWith('#') &&
			!lines[i].startsWith('> ') &&
			!/^\s*[-*]\s+/.test(lines[i]) &&
			!/^\s*\d+\.\s+/.test(lines[i])
		) {
			pLines.push(lines[i].trim());
			i += 1;
		}
		blocks.push({ type: 'paragraph', text: pLines.join(' ') });
	}

	return blocks;
}

export function escapeHtml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

/**
 * Formats inline markdown (`**bold**`, `*italic*`, `` `code` ``, `[text](https://...)`)
 * AFTER escaping all HTML characters. Only http:// and https:// links are allowed.
 */
export function renderSafeInlineMarkdown(raw: string): string {
	let out = escapeHtml(raw);
	out = out.replace(
		/`([^`]+)`/g,
		'<code class="rounded bg-background/80 border border-border px-1 py-0.5 font-mono text-[0.85em]">$1</code>',
	);
	out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
	out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
	out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_m, label: string, url: string) => {
		return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="font-medium text-primary underline hover:opacity-85">${label}</a>`;
	});
	return out;
}
