import { MarkdownManager } from '@tiptap/markdown';
import { editorExtensions } from './editorExtensions.js';
import type { JSONContent } from '@tiptap/core';

let markdownManager: MarkdownManager | undefined;

export function parseEditorPasteMarkdown(text: string): JSONContent[] | undefined {
  markdownManager ??= new MarkdownManager({ extensions: editorExtensions });
  return markdownManager.parse(text).content;
}

export function serializeEditorPasteMarkdown(nodes: JSONContent[]): string {
  markdownManager ??= new MarkdownManager({ extensions: editorExtensions });
  return markdownManager.serialize({ type: 'doc', content: nodes });
}

export function looksLikeMarkdownPaste(text: string): boolean {
  const value = text.trim();
  if (!value) return false;
  return (
    /(^|\n)#{1,6}\s+\S/.test(value) ||
    /(^|\n)>\s+\S/.test(value) ||
    /(^|\n)\s*(?:[-*+]|\d+\.)\s+\S/.test(value) ||
    /(^|\n)```[\s\S]*\n```/.test(value) ||
    /(^|\n)\|.+\|\s*\n\|(?:\s*:?-{3,}:?\s*\|)+/.test(value) ||
    /!\[[^\]]*]\([^)]+\)/.test(value) ||
    /\[[^\]]+]\([^)]+\)/.test(value) ||
    /(?:^|[\s(])(?:\*\*|__)\S[\s\S]*?(?:\*\*|__)(?=$|[\s).,!?:;])/.test(value) ||
    /(?:^|[\s(])(?:\*|_)\S[^*\n]*?(?:\*|_)(?=$|[\s).,!?:;])/.test(value) ||
    /`[^`\n]+`/.test(value)
  );
}
