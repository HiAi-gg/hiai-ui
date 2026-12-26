<script lang="ts">
	import { Search } from 'lucide-svelte';
	import { Emoji, BUILTIN_EMOJI_PACK_META, type EmojiPackMeta } from '../../emoji/index.js';
	import { Flag, CANON_LANGUAGES, type FlagShape, type FlagFinish } from '../../flags/index.js';
	import { rovingTabindex } from '../../lib/interactions/keyboard.js';

	interface Props {
		activeEmojiPack: string;
		loadedPacks: Record<string, EmojiPackMeta>;
		emojiLoading: boolean;
		copiedEmoji: string | null;
		flagShape: FlagShape;
		flagFinish: FlagFinish;
		onSelectPack: (id: string) => void;
		onCopyShortcode: (id: string) => void;
		onSetFlagShape: (s: FlagShape) => void;
		onSetFlagFinish: (f: FlagFinish) => void;
	}

	let {
		activeEmojiPack,
		loadedPacks,
		emojiLoading,
		copiedEmoji,
		flagShape,
		flagFinish,
		onSelectPack,
		onCopyShortcode,
		onSetFlagShape,
		onSetFlagFinish,
	}: Props = $props();

	let emojiSearch = $state('');
	let emojiSize = $state(36);

	const currentEmojiSummary = $derived(
		BUILTIN_EMOJI_PACK_META.find((p) => p.id === activeEmojiPack) ?? BUILTIN_EMOJI_PACK_META[0],
	);
	const currentEmojiPack = $derived(loadedPacks[activeEmojiPack]);
	const visibleEmojiItems = $derived.by(() => {
		const catalog = currentEmojiPack?.catalog ?? [];
		const q = emojiSearch.trim().toLowerCase();
		if (!q) return catalog;
		return catalog.filter(
			(item) => item.id.toLowerCase().includes(q) || item.label.toLowerCase().includes(q),
		);
	});
</script>

<div class="space-y-6">
	<!-- Emoji Collections -->
	<section id="emoji-showcase" class="scroll-mt-24 hiai-surface space-y-5 p-5 sm:p-6" data-slot="card">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div class="space-y-1">
				<h2 class="text-xl font-bold text-foreground">Emoji Collections ({BUILTIN_EMOJI_PACK_META.length})</h2>
				<p class="text-xs text-muted-foreground">Every pack renders ALL items with its own sticker icon. Click any item to copy its component tag.</p>
			</div>
			<div class="flex flex-wrap items-center gap-3">
				<div class="relative flex-1 sm:flex-none">
					<Search class="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
					<input
						type="search"
						bind:value={emojiSearch}
						placeholder="Search emoji..."
						class="h-8 w-full min-w-[140px] rounded-[var(--radius-control)] border border-input bg-background pl-8 pr-2.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:w-44"
					/>
				</div>
				<label class="flex items-center gap-2 text-xs text-muted-foreground">
					<span>Size: <strong class="tabular-nums text-foreground">{emojiSize}px</strong></span>
					<input type="range" min="20" max="72" step="4" bind:value={emojiSize} class="w-24 accent-primary" />
				</label>
			</div>
		</div>

		<div class="flex flex-wrap gap-2" role="tablist" aria-label="Emoji collections" use:rovingTabindex={{ orientation: 'horizontal' }}>
			{#each BUILTIN_EMOJI_PACK_META as pack (pack.id)}
				{@const isActive = activeEmojiPack === pack.id}
				<button
					type="button"
					role="tab"
					aria-selected={isActive}
					data-slot="carousel-menu-item"
					data-active={isActive ? 'true' : 'false'}
					onclick={() => onSelectPack(pack.id)}
					class="inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors {isActive ? 'border-primary bg-primary text-primary-foreground shadow-sm' : 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-muted'}"
				>
					{#if pack.previewThumb}
						<img src={pack.previewThumb} alt="" class="h-5 w-5 shrink-0 object-contain" aria-hidden="true" />
					{:else}
						<span class="text-sm leading-none" aria-hidden="true">{pack.previewChar}</span>
					{/if}
					<span>{pack.label}</span>
					<span class={isActive ? 'opacity-90' : 'text-muted-foreground'}>{pack.countLabel}</span>
				</button>
			{/each}
		</div>

		<div class="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border bg-muted/50 px-3.5 py-2.5 text-xs">
			<div class="flex items-center gap-3">
				{#if currentEmojiSummary.previewThumb}
					<img
						src={currentEmojiSummary.previewThumb}
						alt={currentEmojiSummary.label}
						class="h-10 w-10 shrink-0 rounded-[var(--radius-control)] border border-border bg-card p-1 object-contain"
					/>
				{/if}
				<div class="space-y-0.5">
					<div class="font-semibold text-foreground">
						{currentEmojiSummary.label} — <span class="font-normal text-muted-foreground">{currentEmojiSummary.description}</span>
					</div>
					<div class="text-muted-foreground">
						Author: <span class="text-foreground">{currentEmojiSummary.author}</span> · License: <span class="font-medium text-foreground">{currentEmojiSummary.license}</span>
					</div>
				</div>
			</div>
			<a href={currentEmojiSummary.sourceUrl} target="_blank" rel="noopener noreferrer" class="font-medium text-primary underline">Source ↗</a>
		</div>

		{#if emojiLoading && !currentEmojiPack}
			<div class="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
				{#each Array(20) as _, i (i)}
					<div class="h-16 animate-pulse rounded-[var(--radius-control)] border border-border bg-muted/60"></div>
				{/each}
			</div>
		{:else}
			<div class="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
				{#each visibleEmojiItems as item (item.id)}
					<button
						type="button"
						onclick={() => onCopyShortcode(item.id)}
						title={item.label}
						style="content-visibility: auto; contain-intrinsic-size: 72px 72px;"
						class="flex flex-col items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card p-2.5 text-foreground transition-colors hover:border-primary hover:bg-accent"
					>
						<Emoji name={item.id} set={currentEmojiSummary.id} size={emojiSize} />
						<span class="w-full truncate text-center text-[10px] font-medium text-foreground">
							{copiedEmoji === item.id ? 'Copied!' : item.label}
						</span>
					</button>
				{/each}
			</div>
		{/if}

		<p class="text-xs text-muted-foreground">
			Showing all <strong class="tabular-nums">{visibleEmojiItems.length}</strong> of <strong class="tabular-nums">{currentEmojiPack?.catalog.length ?? currentEmojiSummary.count}</strong> — <strong>{currentEmojiSummary.label}</strong>.
		</p>
	</section>

	<!-- Inline SVG Flags -->
	<section id="flags-showcase" class="scroll-mt-24 hiai-surface space-y-4 p-5 sm:p-6" data-slot="card">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div class="space-y-1">
				<h2 class="text-xl font-bold text-foreground">Inline SVG Flags (24 languages)</h2>
				<p class="text-xs text-muted-foreground">
					Zero external CDN, unique mask IDs, round/square/rect shapes &amp; flat/glass finishes. Artwork from
					<a href="https://github.com/HatScripts/circle-flags" target="_blank" rel="noopener noreferrer" class="underline hover:text-primary">Circle Flags (HatScripts, MIT)</a>.
				</p>
			</div>
			<div class="flex flex-wrap items-center gap-2 text-xs">
				<div class="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-muted/40 p-1" role="group" aria-label="Flag shape">
					{#each [
						{ id: 'round', label: 'Round' },
						{ id: 'square', label: 'Square' },
						{ id: 'rect', label: 'Rect' },
					] as sh (sh.id)}
						<button
							type="button"
							aria-pressed={flagShape === sh.id}
							onclick={() => onSetFlagShape(sh.id as FlagShape)}
							class="rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {flagShape === sh.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
						>{sh.label}</button>
					{/each}
				</div>
				<div class="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-muted/40 p-1" role="group" aria-label="Flag finish">
					{#each [
						{ id: 'flat', label: 'Flat' },
						{ id: 'glass', label: 'Glass' },
					] as fn (fn.id)}
						<button
							type="button"
							aria-pressed={flagFinish === fn.id}
							onclick={() => onSetFlagFinish(fn.id as FlagFinish)}
							class="rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {flagFinish === fn.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
						>{fn.label}</button>
					{/each}
				</div>
			</div>
		</div>
		<div class="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
			{#each CANON_LANGUAGES as lang (lang.code)}
				<div class="flex items-center gap-2 rounded-[var(--radius-control)] border border-border bg-card px-2.5 py-2 text-xs">
					<Flag code={lang.code} size={22} shape={flagShape} finish={flagFinish} label={lang.name} />
					<div class="min-w-0">
						<div class="font-semibold uppercase text-foreground">{lang.code}</div>
						<div class="truncate text-[10px] text-muted-foreground">{lang.name}</div>
					</div>
				</div>
			{/each}
		</div>
	</section>
</div>
