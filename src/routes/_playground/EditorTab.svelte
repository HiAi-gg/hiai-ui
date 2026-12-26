<script lang="ts">
	import { Eye, FileText, Code } from 'lucide-svelte';
	import { BUILTIN_EMOJI_PACK_META } from '../../emoji/index.js';
	import { LeadStory, ProvenanceNote } from '../../content/index.js';
	import type { WorldLocaleCode } from '../../flags/index.js';
	import Alert from '../../components/ui/alert/Alert.svelte';

	type EditorModule = typeof import('../../editor.js');

	interface Props {
		editorMod: EditorModule | null;
		editorError: string | null;
		editorMode: 'visual' | 'markdown' | 'json';
		editorMarkdown: string;
		editorJson: object;
		editorWordCount: number;
		locale: WorldLocaleCode;
		activeEmojiPack: string;
		onSelectEmojiPack: (id: string) => void;
		onModeChange: (mode: 'visual' | 'markdown' | 'json') => void;
		onUpdate: (out: { markdown: string; json: object }) => void;
	}

	let {
		editorMod,
		editorError,
		editorMode,
		editorMarkdown,
		editorJson,
		editorWordCount,
		locale,
		activeEmojiPack,
		onSelectEmojiPack,
		onModeChange,
		onUpdate,
	}: Props = $props();

	const currentPack = $derived(BUILTIN_EMOJI_PACK_META.find((p) => p.id === activeEmojiPack));
</script>

<section id="editorial" class="scroll-mt-24 space-y-5">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div class="space-y-1">
			<h2 class="text-xl font-bold text-foreground sm:text-2xl">DocsMint.com Rich-Text Editor &amp; Editorial</h2>
			<p class="text-xs text-muted-foreground sm:text-sm">
				Extracted from <a href="https://docsmint.com" target="_blank" rel="noopener noreferrer" class="text-primary underline">DocsMint.com</a> (TipTap v3.35). Switch the emoji collection below — the toolbar picker and inline document emojis update immediately!
			</p>
		</div>
		<span class="rounded-full bg-accent px-3 py-1 font-mono text-[11px] font-semibold text-accent-foreground">
			{editorWordCount} words
		</span>
	</div>

	<!-- Live Emoji Pack Sync Bar for the Editor -->
	<div class="hiai-surface flex flex-wrap items-center justify-between gap-3 px-4 py-3" data-slot="editor-emoji-sync-bar">
		<div class="flex items-center gap-2 text-xs font-semibold text-foreground">
			{#if currentPack?.previewThumb}
				<img src={currentPack.previewThumb} alt="" class="h-5 w-5 object-contain" aria-hidden="true" />
			{/if}
			<span>Editor Emoji Pack:</span>
			<span class="text-primary">{currentPack?.label ?? 'System Unicode'}</span>
		</div>
		<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Switch editor emoji collection">
			{#each BUILTIN_EMOJI_PACK_META as pack (pack.id)}
				<button
					type="button"
					aria-pressed={activeEmojiPack === pack.id}
					onclick={() => onSelectEmojiPack(pack.id)}
					class="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors {activeEmojiPack === pack.id ? 'border-primary bg-primary text-primary-foreground shadow-sm' : 'border-border bg-card text-foreground hover:bg-muted'}"
				>
					{#if pack.previewThumb}
						<img src={pack.previewThumb} alt="" class="h-3.5 w-3.5 object-contain" aria-hidden="true" />
					{/if}
					<span>{pack.id === 'iconic-drills' ? 'Drills' : pack.id === 'fun-emoji' ? 'Fun' : pack.id === 'emojitwo' ? '3D' : pack.label.split(' ')[0]}</span>
				</button>
			{/each}
			<button
				type="button"
				aria-pressed={activeEmojiPack === 'native'}
				onclick={() => onSelectEmojiPack('native')}
				class="inline-flex min-h-[32px] items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors {activeEmojiPack === 'native' ? 'border-primary bg-primary text-primary-foreground shadow-sm' : 'border-border bg-card text-foreground hover:bg-muted'}"
			>Unicode</button>
		</div>
	</div>

	<div class="hiai-surface overflow-hidden" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
			<div class="space-y-0.5">
				<h3 class="text-base font-bold text-foreground">Live Editor (Visual · Markdown · JSON)</h3>
				<p class="text-xs text-muted-foreground">
					Click the sticker icon on the right side of the toolbar to search &amp; insert <strong>{currentPack?.label ?? 'Unicode'}</strong> emojis inline.
				</p>
			</div>
			<div class="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-muted/60 p-1 text-xs" role="tablist" aria-label="Editor view mode">
				<button
					type="button"
					role="tab"
					aria-selected={editorMode === 'visual'}
					onclick={() => onModeChange('visual')}
					class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {editorMode === 'visual' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
				>
					<Eye class="h-3.5 w-3.5" aria-hidden="true" />
					Visual
				</button>
				<button
					type="button"
					role="tab"
					aria-selected={editorMode === 'markdown'}
					onclick={() => onModeChange('markdown')}
					class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {editorMode === 'markdown' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
				>
					<FileText class="h-3.5 w-3.5" aria-hidden="true" />
					Markdown
				</button>
				<button
					type="button"
					role="tab"
					aria-selected={editorMode === 'json'}
					onclick={() => onModeChange('json')}
					class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {editorMode === 'json' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
				>
					<Code class="h-3.5 w-3.5" aria-hidden="true" />
					JSON
				</button>
			</div>
		</div>

		<div class="min-h-[340px] bg-background">
			{#if editorError}
				<div class="p-5">
					<Alert variant="destructive" title="Editor failed to load">{editorError}</Alert>
				</div>
			{:else if !editorMod}
				<div class="space-y-3 p-6">
					<div class="h-8 w-2/3 animate-pulse rounded bg-muted"></div>
					<div class="h-4 w-full animate-pulse rounded bg-muted"></div>
					<div class="h-4 w-5/6 animate-pulse rounded bg-muted"></div>
				</div>
			{:else if editorMode === 'visual'}
				{@const EditorComp = editorMod.HiAiEditor}
				<EditorComp
					content={editorMarkdown}
					contentJson={editorJson}
					emojiSet={activeEmojiPack}
					placeholder={editorMod.resolveEditorLabels(locale).placeholder}
					{onUpdate}
				/>
			{:else if editorMode === 'markdown'}
				{@const MdComp = editorMod.MarkdownToggle}
				<MdComp content={editorMarkdown} {onUpdate} />
			{:else}
				{@const JsonComp = editorMod.JsonToggle}
				<div class="p-4">
					<JsonComp value={editorJson} />
				</div>
			{/if}
		</div>
	</div>

	<div class="hiai-surface space-y-4 p-5" data-slot="card">
		<LeadStory
			kicker="Architecture"
			title="One design core across docs, admin dashboards, commerce, and newsrooms"
			summary="Switching data-style swaps every card, popover, header, editor toolbar, carousel, and mobile dock cleanly without duplicating components."
			author="HiAi-UI Core"
			date="2026-12-26"
		/>
		<ProvenanceNote source="DocsMint.com Editor Extraction" updatedAt="v1.8" href="https://docsmint.com" />
	</div>
</section>
