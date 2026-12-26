<!--
  @hiai-gg/hiai-ui/motion — ParallaxBand
  Smooth scroll-linked multi-layer parallax showcase (GPU translate3d, reduced-motion safe).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		/** Parallax shift intensity in pixels (-120..120) */
		speed?: number;
		/** Optional background snippet (or uses active theme aurora gradient) */
		background?: Snippet;
		children?: Snippet;
		class?: string;
	}

	let { speed = 42, background, children, class: className = '' }: Props = $props();
	let containerEl = $state<HTMLDivElement | null>(null);
	let offsetY = $state(0);

	$effect(() => {
		if (typeof window === 'undefined' || !containerEl) return;
		if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
			offsetY = 0;
			return;
		}
		let raf = 0;
		const update = () => {
			if (!containerEl) return;
			const rect = containerEl.getBoundingClientRect();
			const vh = window.innerHeight || 900;
			// normalized -1 (below) to +1 (above)
			const progress = (vh / 2 - (rect.top + rect.height / 2)) / (vh / 2 + rect.height / 2);
			const clamped = Math.max(-1, Math.min(1, progress));
			offsetY = Math.round(clamped * speed * 10) / 10;
		};
		const onScroll = () => {
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(update);
		};
		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});
</script>

<div
	bind:this={containerEl}
	data-slot="parallax-band"
	class={cn('relative overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)]', className)}
>
	<div
		aria-hidden="true"
		class="pointer-events-none absolute -inset-12 will-change-transform"
		style="transform: translate3d(0, {offsetY}px, 0);"
	>
		{#if background}
			{@render background()}
		{:else}
			<div
				class="h-full w-full"
				style="background:
					radial-gradient(circle at 20% 30%, color-mix(in srgb, var(--primary) 42%, transparent) 0%, transparent 45%),
					radial-gradient(circle at 80% 65%, color-mix(in srgb, var(--accent) 70%, var(--primary) 24%) 0%, transparent 48%),
					linear-gradient(135deg, color-mix(in srgb, var(--card) 90%, var(--primary) 10%) 0%, var(--background) 100%);"
			></div>
		{/if}
	</div>

	<div class="relative z-10 will-change-transform" style="transform: translate3d(0, {Math.round(offsetY * -0.18 * 10) / 10}px, 0);">
		{@render children?.()}
	</div>
</div>
