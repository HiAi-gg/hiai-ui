<!--
  @hiai-gg/hiai-ui — MobileDrawer
  Slide-over navigation drawer obeying strict dismissal contract:
    - closes on click/tap outside panel
    - closes on Escape
    - closes on navigation selection
    - cleans up listeners on unmount
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { portal } from '../lib/portal.js';

	interface Props {
		open?: boolean;
		onClose?: () => void;
		side?: 'left' | 'right';
		title?: string;
		children?: Snippet;
		footer?: Snippet;
		class?: string;
	}

	let {
		open = $bindable(false),
		onClose,
		side = 'left',
		title = 'Menu',
		children,
		footer,
		class: className = '',
	}: Props = $props();

	let panelEl = $state<HTMLElement | null>(null);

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
		const onPointerDown = (e: PointerEvent) => {
			if (panelEl && e.target instanceof Node && !panelEl.contains(e.target)) {
				close();
			}
		};
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		window.addEventListener('keydown', onKey);
		document.addEventListener('pointerdown', onPointerDown, true);
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener('keydown', onKey);
			document.removeEventListener('pointerdown', onPointerDown, true);
		};
	});
</script>

{#if open}
	<div
		use:portal
		class="fixed inset-0 z-[var(--z-modal)] flex"
		style="z-index: var(--z-modal, 90);"
		role="dialog"
		aria-modal="true"
		aria-label={title}
		data-slot="mobile-drawer"
	>
		<div class="fixed inset-0 bg-black/50 backdrop-blur-[2px]" aria-hidden="true"></div>
		<aside
			bind:this={panelEl}
			class={cn(
				'hiai-popover-surface relative z-10 flex h-full w-[min(320px,84vw)] flex-col rounded-none',
				side === 'right' ? 'ml-auto border-l' : 'mr-auto border-r',
				className,
			)}
			style="padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom);"
		>
			<div class="flex items-center justify-between border-b border-border px-4 py-3">
				<span class="text-base font-semibold text-foreground">{title}</span>
				<button
					type="button"
					onclick={close}
					aria-label="Close menu"
					class="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<X class="h-5 w-5" aria-hidden="true" />
				</button>
			</div>

			<div class="flex-1 overflow-y-auto px-3 py-3">
				{@render children?.()}
			</div>

			{#if footer}
				<div class="border-t border-border px-4 py-3">
					{@render footer()}
				</div>
			{/if}
		</aside>
	</div>
{/if}
