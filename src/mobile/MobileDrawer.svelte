<!--
  @hiai-gg/hiai-ui — MobileDrawer
  Modern slide-over & full-screen navigation drawer obeying strict dismissal contract:
    - supports `side`: 'left' | 'right'
    - supports `variant`: 'auto' | 'compact' | 'floating' | 'editorial' | 'fullscreen'
      (`auto` adapts automatically to the active `data-style`: glass/pop -> floating,
      editorial/brutal/cyber -> fullscreen bold takeover, hiai/material/minimal -> compact)
    - closes on click/tap outside panel, Escape, or explicit × button
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { portal } from '../lib/portal.js';
	import { focusTrap, swipe } from '../lib/interactions/index.js';
	import { getThemeContext } from '../theme/theme.svelte.js';

	export type MobileDrawerVariant = 'auto' | 'compact' | 'floating' | 'editorial' | 'fullscreen';

	interface Props {
		open?: boolean;
		onClose?: () => void;
		side?: 'left' | 'right';
		variant?: MobileDrawerVariant;
		title?: string;
		children?: Snippet;
		footer?: Snippet;
		class?: string;
	}

	let {
		open = $bindable(false),
		onClose,
		side = 'left',
		variant = 'auto',
		title = 'Menu',
		children,
		footer,
		class: className = '',
	}: Props = $props();

	const themeCtx = getThemeContext();
	let panelEl = $state<HTMLElement | null>(null);
	let dragX = $state(0);
	let dragging = $state(false);

	const resolvedVariant = $derived.by<Exclude<MobileDrawerVariant, 'auto'>>(() => {
		if (variant !== 'auto') return variant;
		const st = themeCtx?.style ?? (typeof document !== 'undefined' ? document.documentElement.getAttribute('data-style') : 'hiai');
		if (st === 'glass' || st === 'pop') return 'floating';
		if (st === 'editorial' || st === 'brutal' || st === 'cyber') return 'fullscreen';
		return 'compact';
	});

	function close() {
		dragX = 0;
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
		const onPointerDown = (e: PointerEvent) => {
			if (resolvedVariant !== 'fullscreen' && panelEl && e.target instanceof Node && !panelEl.contains(e.target)) {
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

	const panelClasses = $derived(
		resolvedVariant === 'fullscreen'
			? 'h-full w-full rounded-none border-0 bg-background/95 backdrop-blur-xl'
			: resolvedVariant === 'floating'
				? cn(
						'my-3 h-[calc(100dvh-1.5rem)] w-[min(340px,calc(100vw-1.5rem))] rounded-[var(--radius-panel)] border',
						side === 'right' ? 'ml-auto mr-3' : 'mr-auto ml-3',
					)
				: resolvedVariant === 'editorial'
					? cn(
							'h-full w-[min(420px,92vw)] rounded-none border-x-2 border-foreground',
							side === 'right' ? 'ml-auto border-r-0' : 'mr-auto border-l-0',
						)
					: cn(
							'h-full w-[min(320px,84vw)] rounded-none',
							side === 'right' ? 'ml-auto border-l' : 'mr-auto border-r',
						),
	);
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
		data-drawer-side={side}
		data-drawer-variant={resolvedVariant}
	>
		<div class="fixed inset-0 bg-black/55 backdrop-blur-[3px]" aria-hidden="true"></div>
		<aside
			bind:this={panelEl}
			use:focusTrap={{ enabled: true, restoreFocus: true }}
			use:swipe={{
				axis: 'x',
				threshold: 72,
				disabled: resolvedVariant === 'fullscreen',
				onMove: (dx) => {
					if (side === 'left' && dx < 0) {
						dragging = true;
						dragX = dx;
					} else if (side === 'right' && dx > 0) {
						dragging = true;
						dragX = dx;
					} else {
						dragX = 0;
					}
				},
				onEnd: () => {
					dragging = false;
					dragX = 0;
				},
				onSwipeLeft: () => {
					if (side === 'left') close();
				},
				onSwipeRight: () => {
					if (side === 'right') close();
				},
			}}
			class={cn(
				'hiai-popover-surface relative z-10 flex flex-col',
				!dragging && 'transition-transform duration-200 ease-out',
				panelClasses,
				className,
			)}
			style="padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom); transform: translateX({dragX}px);"
		>
			<div
				class={cn(
					'flex items-center justify-between border-b border-border px-4 py-3',
					resolvedVariant === 'fullscreen' && 'mx-auto w-full max-w-4xl px-6 py-5',
					resolvedVariant === 'editorial' && 'border-b-2 border-foreground px-6 py-4',
				)}
			>
				<div class="flex items-center gap-2">
					<span
						class={cn(
							'font-bold text-foreground',
							resolvedVariant === 'fullscreen' ? 'text-xl tracking-tight sm:text-2xl' : 'text-base',
							resolvedVariant === 'editorial' && 'uppercase tracking-[0.1em]',
						)}
					>{title}</span>
					<span class="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-foreground">
						{resolvedVariant}
					</span>
				</div>
				<button
					type="button"
					onclick={close}
					aria-label="Close menu"
					data-slot="mobile-drawer-close"
					class={cn(
						'inline-flex items-center justify-center rounded-[var(--radius-control)] border border-border text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
						resolvedVariant === 'fullscreen' ? 'h-11 w-11 rounded-full' : 'h-9 w-9',
					)}
				>
					<X class={resolvedVariant === 'fullscreen' ? 'h-6 w-6' : 'h-5 w-5'} aria-hidden="true" />
				</button>
			</div>

			<div
				class={cn(
					'flex-1 overflow-y-auto overscroll-contain',
					resolvedVariant === 'fullscreen'
						? 'mx-auto w-full max-w-4xl px-6 py-6 hiai-drawer-fullscreen-body'
						: resolvedVariant === 'editorial'
							? 'px-6 py-5 hiai-drawer-editorial-body'
							: 'px-3 py-3',
				)}
			>
				{@render children?.()}
			</div>

			{#if footer}
				<div
					class={cn(
						'border-t border-border px-4 py-3',
						resolvedVariant === 'fullscreen' && 'mx-auto w-full max-w-4xl px-6 py-4',
					)}
				>
					{@render footer()}
				</div>
			{/if}
		</aside>
	</div>
{/if}

<style>
	.hiai-drawer-fullscreen-body :global(a) {
		font-size: clamp(1.5rem, 5vw, 2.75rem);
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.15;
		padding-block: 0.65rem;
	}
	.hiai-drawer-editorial-body :global(a) {
		font-size: 1.25rem;
		font-weight: 700;
		letter-spacing: -0.015em;
		border-bottom: 1px solid var(--border);
		border-radius: 0;
		padding-block: 0.75rem;
	}
</style>
