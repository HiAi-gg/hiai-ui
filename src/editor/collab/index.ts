/**
 * @hiai-gg/hiai-ui/editor/collab — Optional Yjs collaboration helpers.
 * Requires optional peerDeps: yjs, y-websocket, @tiptap/extension-collaboration, @tiptap/extension-collaboration-caret.
 */
export interface CollaborationUser {
	name: string;
	color: string;
}

export interface CollaborationConfig {
	document: unknown;
	provider?: unknown;
	field?: string;
	user?: CollaborationUser;
}

export async function createCollaborationExtensions(config: CollaborationConfig): Promise<unknown[]> {
	const [{ default: Collaboration }, { default: CollaborationCaret }] = await Promise.all([
		import('@tiptap/extension-collaboration'),
		import('@tiptap/extension-collaboration-caret'),
	]);
	const extensions: unknown[] = [
		Collaboration.configure({
			document: config.document as never,
			field: config.field ?? 'default',
		}),
	];
	if (config.provider && config.user) {
		extensions.push(
			CollaborationCaret.configure({
				provider: config.provider as never,
				user: config.user,
			}),
		);
	}
	return extensions;
}
