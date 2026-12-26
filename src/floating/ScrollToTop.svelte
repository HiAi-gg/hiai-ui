<!--
  @hiai-gg/hiai-ui — ScrollToTop (enhanced)
  Supports custom `scrollTarget` container, optional SVG circular reading-progress ring,
  and works both inside FloatingDock and standalone.
-->
<script lang="ts">
	import { ArrowUp } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import type { FloatingDockPosition } from './FloatingDock.svelte';

	interface Props {
		threshold?: number;
		scrollTarget?: HTMLElement | null;
		showProgress?: boolean;
		standalone?: boolean;
		position?: FloatingDockPosition;
		ariaLabel?: string;
		class?: string;
	}

	let {
		threshold = 320,
		scrollTarget = null,
		showProgress = true,
		standalone = false,
		position = 'bottom-right',
		ariaLabel = 'Scroll to top',
		class: className = '',
	}: Props = $props();

	let visible = $state(false);
	let progress = $state(0);

	const RADIUS = 19;
	const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
	const strokeOffset = $derived(CIRCUMFERENCE * (1 - progress));

	$effect(() => {
		if (typeof window === 'undefined') return;
		const target = scrollTarget;
		const onScroll = () => {
			if (target) {
				const top = target.scrollTop;
				const max = Math.max(1, target.scrollHeight - target.clientHeight);
				visible = top > threshold;
				progress = Math.min(1, Math.max(0, top / max));
			} else {
				const top = window.scrollY;
				const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
				visible = top > threshold;
				progress = Math.min(1, Math.max(0, top / max));
			}
		};
		const el = target ?? window;
		el.addEventListener('scroll', onScroll, { passive: true });
		onScroll();
		return () => el.removeEventListener('scroll', onScroll);
	});

	function scrollToTop() {
		const behavior: ScrollBehavior =
			typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
				? 'auto'
				: 'smooth';
		if (scrollTarget) {
			scrollTarget.scrollTo({ top: 0, behavior });
		} else if (typeof window !== 'undefined') {
			window.scrollTo({ top: 0, behavior });
		}
	}
</script>

{#if visible}
	<button
		type="button"
		onclick={scrollToTop}
		aria-label={ariaLabel}
		data-slot="scroll-to-top"
		class={cn(
			'hiai-popover-surface pointer-events-auto relative inline-flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
			standalone && (position === 'bottom-left' ? 'fixed left-4 z-[var(--z-floating)]' : 'fixed right-4 z-[var(--z-floating)]'),
			className,
		)}
		style={standalone
			? 'bottom: calc(1rem + var(--bottom-nav-offset, 0px) + var(--compare-tray-offset, 0px) + env(safe-area-inset-bottom));'
			: undefined}
	>
		{#if showProgress}
			<svg
				class="pointer-events-none absolute inset-0 -rotate-90"
				viewBox="0 0 44 44"
				aria-hidden="true"
			>
				<circle
					cx="22"
					cy="22"
					r={RADIUS}
					fill="none"
					stroke="currentColor"
					stroke-opacity="0.14"
					stroke-width="2.5"
				/>
				<circle
					cx="22"
					cy="22"
					r={RADIUS}
					fill="none"
					stroke="var(--primary)"
					stroke-width="2.5"
					stroke-dasharray={CIRCUMFERENCE}
					stroke-dashoffset={strokeOffset}
					stroke-linecap="round"
				/>
			</svg>
		{/if}
		<ArrowUp class="h-4 w-4" aria-hidden="true" />
	</button>
{/if}
