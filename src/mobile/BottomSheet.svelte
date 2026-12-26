<!--
  @hiai-gg/hiai-ui — BottomSheet
  Accessible mobile sheet (backdrop click, Escape dismissal, safe-area inset, dvh cap).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { portal } from '../lib/portal.js';
	import { focusTrap, swipe } from '../lib/interactions/index.js';

	interface Props {
		open?: boolean;
		onClose?: () => void;
		title?: string;
		children?: Snippet;
		footer?: Snippet;
		showHandle?: boolean;
		class?: string;
	}

	let {
		open = $bindable(false),
		onClose,
		title,
		children,
		footer,
		showHandle = true,
		class: className = '',
	}: Props = $props();

	let sheetEl = $state<HTMLDivElement | null>(null);
	let dragY = $state(0);
	let dragging = $state(false);

	function close() {
		dragY = 0;
		dragging = false;
		open = false;
		onClose?.();
	}

	$effect(() => {
		if (!open || typeof window === 'undefined') return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				close();
			}
		};
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		window.addEventListener('keydown', onKey);
		queueMicrotask(() => sheetEl?.focus());
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener('keydown', onKey);
		};
	});
</script>

{#if open}
	<div
		use:portal
		class="fixed inset-0 z-[var(--z-modal)] flex items-end justify-center"
		style="z-index: var(--z-modal, 90);"
		role="dialog"
		aria-modal="true"
		aria-label={title ?? 'Sheet'}
		data-slot="bottom-sheet"
	>
		<!-- Backdrop -->
		<button
			type="button"
			aria-label="Close sheet"
			onclick={close}
			class="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
		></button>

		<!-- Panel -->
		<div
			bind:this={sheetEl}
			tabindex="-1"
			use:focusTrap={{ enabled: true, restoreFocus: true }}
			use:swipe={{
				axis: 'y',
				respectScrollTop: true,
				threshold: 80,
				onMove: (_dx, dy) => {
					if (dy > 0) {
						dragging = true;
						dragY = dy;
					} else {
						dragY = 0;
					}
				},
				onEnd: () => {
					dragging = false;
					dragY = 0;
				},
				onSwipeDown: () => close(),
			}}
			class={cn(
				'hiai-popover-surface relative z-10 flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-b-none rounded-t-[var(--radius-panel)] outline-none',
				!dragging && 'transition-transform duration-200 ease-out',
				className,
			)}
			style="padding-bottom: env(safe-area-inset-bottom); transform: translateY({dragY}px);"
		>
			{#if showHandle}
				<div class="flex justify-center pt-2.5 pb-1" aria-hidden="true">
					<div class="h-1 w-10 rounded-full bg-border"></div>
				</div>
			{/if}

			{#if title}
				<div class="flex items-center justify-between border-b border-border px-4 py-3">
					<h2 class="text-base font-semibold text-foreground">{title}</h2>
					<button
						type="button"
						onclick={close}
						aria-label="Close"
						data-slot="bottom-sheet-close"
						class="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						<X class="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
			{:else}
				<div class="flex items-center justify-end px-3 pt-1.5">
					<button
						type="button"
						onclick={close}
						aria-label="Close"
						data-slot="bottom-sheet-close"
						class="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						<X class="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
			{/if}

			<div class="flex-1 overflow-y-auto overscroll-contain px-4 py-3">
				{@render children?.()}
			</div>

			{#if footer}
				<div class="border-t border-border px-4 py-3">
					{@render footer()}
				</div>
			{/if}
		</div>
	</div>
{/if}
