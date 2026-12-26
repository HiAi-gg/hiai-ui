<!--
  @hiai-gg/hiai-ui/chrome — SearchModal
  Portaled ⌘K / Ctrl+K instant search palette with keyboard navigation,
  category badges, Escape/outside dismissal, and explicit × close button.
-->
<script lang="ts">
	import { Search, X, CornerDownLeft } from 'lucide-svelte';
	import { portal } from '../lib/portal.js';
	import { focusTrap } from '../lib/interactions/keyboard.js';
	import { cn } from '../lib/utils.js';

	export interface SearchModalItem {
		id: string;
		title: string;
		subtitle?: string;
		category?: string;
		href?: string;
	}

	interface Props {
		open?: boolean;
		items: ReadonlyArray<SearchModalItem>;
		placeholder?: string;
		shortcutEnabled?: boolean;
		onSelect?: (item: SearchModalItem) => void;
		onClose?: () => void;
		class?: string;
	}

	let {
		open = $bindable(false),
		items,
		placeholder = 'Search docs, components, palettes...',
		shortcutEnabled = true,
		onSelect,
		onClose,
		class: className = '',
	}: Props = $props();

	let query = $state('');
	let activeIdx = $state(0);
	let inputEl = $state<HTMLInputElement | null>(null);

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return items;
		return items.filter(
			(i) =>
				i.title.toLowerCase().includes(q) ||
				(i.subtitle ?? '').toLowerCase().includes(q) ||
				(i.category ?? '').toLowerCase().includes(q),
		);
	});

	$effect(() => {
		activeIdx = 0;
		void query;
	});

	function close() {
		open = false;
		query = '';
		onClose?.();
	}

	function pick(item: SearchModalItem) {
		onSelect?.(item);
		close();
	}

	$effect(() => {
		if (!shortcutEnabled || typeof window === 'undefined') return;
		const onGlobalKey = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				open = !open;
			}
		};
		window.addEventListener('keydown', onGlobalKey);
		return () => window.removeEventListener('keydown', onGlobalKey);
	});

	$effect(() => {
		if (!open || typeof window === 'undefined') return;
		queueMicrotask(() => inputEl?.focus());
		const onKey = (e: KeyboardEvent) => {
			if (e.isComposing) return;
			if (e.key === 'Escape') {
				e.preventDefault();
				close();
			} else if (e.key === 'ArrowDown') {
				e.preventDefault();
				activeIdx = Math.min(Math.max(0, filtered.length - 1), activeIdx + 1);
			} else if (e.key === 'ArrowUp') {
				e.preventDefault();
				activeIdx = Math.max(0, activeIdx - 1);
			} else if (e.key === 'Home') {
				e.preventDefault();
				activeIdx = 0;
			} else if (e.key === 'End') {
				e.preventDefault();
				activeIdx = Math.max(0, filtered.length - 1);
			} else if (e.key === 'Enter' && filtered[activeIdx]) {
				e.preventDefault();
				pick(filtered[activeIdx]);
			}
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

{#if open}
	<div
		use:portal
		role="dialog"
		aria-modal="true"
		aria-label="Search"
		data-slot="search-modal"
		class="fixed inset-0 flex items-start justify-center bg-black/55 px-3 pt-[12vh] backdrop-blur-[3px]"
		style="z-index: var(--z-modal, 90);"
	>
		<button type="button" class="fixed inset-0 cursor-default" aria-label="Close search" onclick={close}></button>
		<div
			use:focusTrap={{ enabled: true, initialFocus: 'input[type="search"]', restoreFocus: true }}
			class={cn('hiai-popover-surface relative z-10 flex max-h-[70dvh] w-full max-w-xl flex-col overflow-hidden rounded-[var(--radius-panel)]', className)}
		>
			<div class="flex items-center gap-2.5 border-b border-border px-4 py-3">
				<Search class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
				<input
					bind:this={inputEl}
					type="search"
					role="combobox"
					aria-expanded="true"
					aria-controls="hiai-search-listbox"
					aria-activedescendant={filtered[activeIdx] ? `hiai-search-opt-${filtered[activeIdx].id}` : undefined}
					bind:value={query}
					{placeholder}
					class="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
				/>
				<button
					type="button"
					onclick={close}
					aria-label="Close search modal"
					class="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
				>
					<X class="h-4 w-4" aria-hidden="true" />
				</button>
			</div>

			<div id="hiai-search-listbox" role="listbox" aria-label="Search results" class="flex-1 overflow-y-auto overscroll-contain p-2">
				{#if filtered.length === 0}
					<div class="py-10 text-center text-xs text-muted-foreground">No results matching "{query}".</div>
				{:else}
					{#each filtered as item, idx (item.id)}
						{#if item.href}
							<a
								id={`hiai-search-opt-${item.id}`}
								role="option"
								aria-selected={idx === activeIdx}
								href={item.href}
								onclick={() => pick(item)}
								class={cn(
									'flex items-center justify-between gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-left transition-colors',
									idx === activeIdx ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-muted',
								)}
							>
								<div class="min-w-0">
									<div class="truncate text-sm font-semibold">{item.title}</div>
									{#if item.subtitle}
										<div class="truncate text-xs text-muted-foreground">{item.subtitle}</div>
									{/if}
								</div>
								<div class="flex shrink-0 items-center gap-2">
									{#if item.category}
										<span class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">{item.category}</span>
									{/if}
									<CornerDownLeft class="h-3.5 w-3.5 opacity-50" aria-hidden="true" />
								</div>
							</a>
						{:else}
							<button
								id={`hiai-search-opt-${item.id}`}
								role="option"
								aria-selected={idx === activeIdx}
								type="button"
								onclick={() => pick(item)}
								class={cn(
									'flex w-full items-center justify-between gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-left transition-colors',
									idx === activeIdx ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-muted',
								)}
							>
								<div class="min-w-0">
									<div class="truncate text-sm font-semibold">{item.title}</div>
									{#if item.subtitle}
										<div class="truncate text-xs text-muted-foreground">{item.subtitle}</div>
									{/if}
								</div>
								{#if item.category}
									<span class="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">{item.category}</span>
								{/if}
							</button>
						{/if}
					{/each}
				{/if}
			</div>

			<div class="flex items-center justify-between border-t border-border px-4 py-2 text-[10px] text-muted-foreground">
				<span>↑↓ Navigate · Enter Open · Esc Close</span>
				<span class="font-mono">⌘K / Ctrl+K</span>
			</div>
		</div>
	</div>
{/if}
