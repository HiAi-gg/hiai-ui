<!--
  @hiai-gg/hiai-ui/mobile — Sheet
  Accessible 4-side slide-over sheet (top | bottom | left | right) using .hiai-popover-surface,
  portal, focusTrap, Escape & backdrop dismissal.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { X } from 'lucide-svelte';
	import { portal } from '../lib/portal.js';
	import { focusTrap } from '../lib/interactions/keyboard.js';
	import { cn } from '../lib/utils.js';

	export type SheetSide = 'top' | 'bottom' | 'left' | 'right';

	interface Props {
		open?: boolean;
		side?: SheetSide;
		title?: string;
		maxWidthClass?: string;
		onClose?: () => void;
		class?: string;
		children?: Snippet;
		footer?: Snippet;
	}

	let {
		open = $bindable(false),
		side = 'right',
		title = '',
		maxWidthClass = 'max-w-sm',
		onClose,
		class: className = '',
		children,
		footer,
	}: Props = $props();

	function close() {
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
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	const positionClass = $derived(
		side === 'left'
			? `inset-y-0 left-0 h-full w-[min(90vw,24rem)] ${maxWidthClass} rounded-l-none rounded-r-[var(--radius-panel)] border-r`
			: side === 'top'
				? 'inset-x-0 top-0 w-full max-h-[85dvh] rounded-t-none rounded-b-[var(--radius-panel)] border-b'
				: side === 'bottom'
					? 'inset-x-0 bottom-0 w-full max-h-[85dvh] rounded-b-none rounded-t-[var(--radius-panel)] border-t'
					: `inset-y-0 right-0 h-full w-[min(90vw,24rem)] ${maxWidthClass} rounded-r-none rounded-l-[var(--radius-panel)] border-l`,
	);
</script>

{#if open}
	<div
		use:portal
		role="dialog"
		aria-modal="true"
		aria-label={title || 'Panel'}
		data-slot="sheet"
		data-side={side}
		class="fixed inset-0"
		style="z-index: var(--z-modal, 90);"
	>
		<button
			type="button"
			class="fixed inset-0 cursor-default bg-black/50 backdrop-blur-[2px]"
			aria-label="Close panel"
			onclick={close}
		></button>
		<aside
			use:focusTrap={{ enabled: true, restoreFocus: true }}
			class={cn(
				'hiai-popover-surface fixed flex flex-col overflow-hidden text-popover-foreground',
				positionClass,
				className,
			)}
			style="padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom);"
		>
			<div class="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--surface-border)] px-4 py-3">
				<h2 class="truncate text-sm font-bold text-foreground">{title}</h2>
				<button
					type="button"
					onclick={close}
					aria-label="Close"
					data-slot="sheet-close"
					class="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<X class="h-4 w-4" aria-hidden="true" />
				</button>
			</div>

			<div class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
				{@render children?.()}
			</div>

			{#if footer}
				<div class="shrink-0 border-t border-[var(--surface-border)] p-4">
					{@render footer()}
				</div>
			{/if}
		</aside>
	</div>
{/if}
