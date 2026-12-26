<!--
  @hiai-gg/hiai-ui — CompareTray
  Sticky bottom comparison bar that publishes its height to `--compare-tray-offset`
  so FloatingDock smoothly clears it on Desktop, Tablet, and Mobile.
-->
<script lang="ts">
	import { X, ArrowRight } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface CompareItem {
		id: string;
		title: string;
		image?: string;
		subtitle?: string;
	}

	interface Props {
		items: ReadonlyArray<CompareItem>;
		maxItems?: number;
		onRemove?: (id: string) => void;
		onClear?: () => void;
		onCompare?: () => void;
		compareLabel?: string;
		clearLabel?: string;
		class?: string;
	}

	let {
		items,
		maxItems = 4,
		onRemove,
		onClear,
		onCompare,
		compareLabel = 'Compare',
		clearLabel = 'Clear',
		class: className = '',
	}: Props = $props();

	let trayEl = $state<HTMLDivElement | null>(null);

	$effect(() => {
		if (typeof document === 'undefined') return;
		const root = document.documentElement;
		if (items.length === 0 || !trayEl) {
			root.style.setProperty('--compare-tray-offset', '0px');
			return;
		}
		const update = () => {
			if (!trayEl) {
				root.style.setProperty('--compare-tray-offset', '0px');
				return;
			}
			const rect = trayEl.getBoundingClientRect();
			const isDesktop = window.innerWidth >= 1024;
			// On desktop, centered pill clears bottom-right FAB horizontally; only push up on mobile/tablet
			root.style.setProperty(
				'--compare-tray-offset',
				isDesktop ? '0px' : `${Math.ceil(rect.height + 8)}px`,
			);
		};
		update();
		const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
		ro?.observe(trayEl);
		window.addEventListener('resize', update, { passive: true });
		return () => {
			ro?.disconnect();
			window.removeEventListener('resize', update);
			root.style.setProperty('--compare-tray-offset', '0px');
		};
	});
</script>

{#if items.length > 0}
	<div
		bind:this={trayEl}
		data-slot="compare-tray"
		role="region"
		aria-label="Comparison tray"
		class={cn(
			'fixed inset-x-0 flex justify-center px-3 pointer-events-none',
			className,
		)}
		style="z-index: var(--z-compare, 48); bottom: calc(0.75rem + var(--bottom-nav-offset, 0px) + env(safe-area-inset-bottom));"
	>
		<div class="hiai-popover-surface pointer-events-auto flex w-full max-w-2xl flex-col gap-1.5 rounded-[var(--radius-panel)] px-3 py-2 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-between sm:gap-2 sm:rounded-full sm:px-3">
			<div class="flex min-w-0 flex-1 items-center gap-1.5">
				<div class="hiai-no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
					{#each items as item (item.id)}
						<div class="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-muted px-2 py-1 text-[11px] font-medium text-foreground sm:gap-1.5 sm:px-2.5 sm:text-xs">
							{#if item.image}
								<img src={item.image} alt="" class="h-4 w-4 rounded-full object-cover" />
							{/if}
							<span class="whitespace-nowrap">{item.title}</span>
							{#if onRemove}
								<button
									type="button"
									onclick={() => onRemove(item.id)}
									aria-label="Remove {item.title}"
									class="rounded-full p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
								>
									<X class="h-3 w-3" aria-hidden="true" />
								</button>
							{/if}
						</div>
					{/each}
				</div>
				<span class="shrink-0 text-[11px] font-medium tabular-nums text-muted-foreground">{items.length}/{maxItems}</span>
			</div>

			<div class="flex shrink-0 items-center justify-end gap-1.5">
				{#if onClear}
					<button
						type="button"
						onclick={onClear}
						class="rounded-full px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
					>
						{clearLabel}
					</button>
				{/if}
				{#if onCompare}
					<button
						type="button"
						onclick={onCompare}
						class="inline-flex items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
					>
						{compareLabel}
						<ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				{/if}
				{#if onClear}
					<button
						type="button"
						onclick={onClear}
						aria-label="Close comparison tray"
						data-slot="compare-tray-close"
						class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						<X class="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				{/if}
			</div>
		</div>
	</div>
{/if}
