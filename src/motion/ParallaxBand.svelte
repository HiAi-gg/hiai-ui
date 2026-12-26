<!--
  @hiai-gg/hiai-ui/motion — ParallaxBand
  Multi-layer scroll-linked parallax showcase.
  Uses native CSS Scroll-Driven Animations (`view-timeline`) when supported,
  with an IntersectionObserver-gated rAF fallback (reduced-motion safe).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		/** Parallax shift intensity in pixels (-120..120) */
		speed?: number;
		/** Preset shift intensity when speed isn't explicitly overridden */
		depth?: 'subtle' | 'medium' | 'deep';
		/** Optional background snippet (or uses active theme aurora gradient) */
		background?: Snippet;
		/** Optional midground decorative layer (or uses subtle floating orbs) */
		midground?: Snippet;
		children?: Snippet;
		class?: string;
	}

	const DEPTH_MAP = { subtle: 24, medium: 46, deep: 78 } as const;

	let {
		speed,
		depth = 'medium',
		background,
		midground,
		children,
		class: className = '',
	}: Props = $props();

	const shiftPx = $derived(speed ?? DEPTH_MAP[depth]);

	let containerEl = $state<HTMLDivElement | null>(null);
	let offsetY = $state(0);
	let useNative = $state(false);

	$effect(() => {
		if (typeof window === 'undefined' || !containerEl) return;
		if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
			offsetY = 0;
			useNative = false;
			return;
		}
		const supportsNative =
			typeof CSS !== 'undefined' &&
			typeof CSS.supports === 'function' &&
			CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
		if (supportsNative) {
			useNative = true;
			offsetY = 0;
			return;
		}

		useNative = false;
		let raf = 0;
		let active = false;
		const update = () => {
			if (!containerEl) return;
			const rect = containerEl.getBoundingClientRect();
			const vh = window.innerHeight || 900;
			const progress = (vh / 2 - (rect.top + rect.height / 2)) / (vh / 2 + rect.height / 2);
			const clamped = Math.max(-1, Math.min(1, progress));
			offsetY = Math.round(clamped * shiftPx * 10) / 10;
		};
		const onScroll = () => {
			if (!active) return;
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(update);
		};
		const io =
			typeof IntersectionObserver !== 'undefined'
				? new IntersectionObserver(
						(entries) => {
							active = entries.some((e) => e.isIntersecting);
							if (active) update();
						},
						{ rootMargin: '160px 0px 160px 0px' },
					)
				: null;
		if (io) {
			io.observe(containerEl);
		} else {
			active = true;
		}
		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });
		return () => {
			io?.disconnect();
			cancelAnimationFrame(raf);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});
</script>

<div
	bind:this={containerEl}
	data-slot="parallax-band"
	data-depth={depth}
	data-parallax-native={useNative ? 'true' : undefined}
	class={cn('relative overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)]', className)}
>
	<!-- Background Layer -->
	<div
		aria-hidden="true"
		data-parallax-layer="bg"
		class="pointer-events-none absolute -inset-16 will-change-transform"
		style={useNative
			? `--parallax-distance: ${shiftPx}px;`
			: `transform: translate3d(0, ${offsetY}px, 0);`}
	>
		{#if background}
			{@render background()}
		{:else}
			<div
				class="h-full w-full"
				style="background:
					radial-gradient(circle at 18% 28%, color-mix(in srgb, var(--primary) 42%, transparent) 0%, transparent 46%),
					radial-gradient(circle at 82% 68%, color-mix(in srgb, var(--accent) 70%, var(--primary) 28%) 0%, transparent 50%),
					linear-gradient(135deg, color-mix(in srgb, var(--card) 90%, var(--primary) 10%) 0%, var(--background) 100%);"
			></div>
		{/if}
	</div>

	<!-- Midground Layer (floating theme-reactive orbs or custom snippet) -->
	<div
		aria-hidden="true"
		data-parallax-layer="mid"
		class="pointer-events-none absolute inset-0 will-change-transform"
		style={useNative
			? `--parallax-distance: ${Math.round(shiftPx * -0.55)}px;`
			: `transform: translate3d(0, ${Math.round(offsetY * -0.55 * 10) / 10}px, 0);`}
	>
		{#if midground}
			{@render midground()}
		{:else}
			<span
				class="absolute -left-6 top-6 h-28 w-28 rounded-full opacity-35 blur-2xl"
				style="background: var(--primary);"
			></span>
			<span
				class="absolute right-8 -top-4 h-20 w-20 rounded-full border border-primary/30 bg-card/30 backdrop-blur-md"
			></span>
			<span
				class="absolute bottom-3 left-1/4 h-12 w-12 rotate-12 rounded-[var(--radius-card)] border border-primary/25 bg-accent/40 backdrop-blur-sm"
			></span>
		{/if}
	</div>

	<!-- Foreground Layer -->
	<div
		data-parallax-layer="fg"
		class="relative z-10 will-change-transform"
		style={useNative
			? `--parallax-distance: ${Math.round(shiftPx * -0.18)}px;`
			: `transform: translate3d(0, ${Math.round(offsetY * -0.18 * 10) / 10}px, 0);`}
	>
		{@render children?.()}
	</div>
</div>
