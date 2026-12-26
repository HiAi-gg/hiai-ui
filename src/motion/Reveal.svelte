<!--
  @hiai-gg/hiai-ui/motion — Reveal
  Supports two modes:
  - `observer` (default): IntersectionObserver fade/rise with safety timer so tall sections never stick at opacity: 0.
  - `scroll-driven`: Native CSS Scroll-Driven `view(block)` scrubbing (`data-scroll-reveal`) with automatic
    IntersectionObserver fallback for older browsers.
  All presets respect `prefers-reduced-motion` and `[data-motion="none"]`.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	export type RevealPreset =
		| 'fade-up'
		| 'scale-in'
		| 'slide-left'
		| 'slide-right'
		| 'clip-reveal'
		| 'cinematic-zoom';

	interface Props {
		preset?: RevealPreset;
		mode?: 'observer' | 'scroll-driven';
		delayMs?: number;
		immediate?: boolean;
		children?: Snippet;
		class?: string;
	}

	let {
		preset = 'fade-up',
		mode = 'observer',
		delayMs = 0,
		immediate = false,
		children,
		class: className = '',
	}: Props = $props();

	let el = $state<HTMLDivElement | null>(null);
	let shown = $state(false);
	let nativeScrollDriven = $state(false);

	const PRESET_HIDDEN_CLASSES: Record<RevealPreset, string> = {
		'fade-up': 'opacity-0 translate-y-5',
		'scale-in': 'opacity-0 scale-95 translate-y-3',
		'slide-left': 'opacity-0 translate-x-6',
		'slide-right': 'opacity-0 -translate-x-6',
		'clip-reveal': 'opacity-0 translate-y-4',
		'cinematic-zoom': 'opacity-0 scale-92 translate-y-5',
	};

	$effect(() => {
		if (immediate) {
			shown = true;
			return;
		}
		if (typeof window === 'undefined' || !el) return;
		if (
			window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
			typeof IntersectionObserver === 'undefined'
		) {
			shown = true;
			return;
		}

		if (
			mode === 'scroll-driven' &&
			typeof CSS !== 'undefined' &&
			typeof CSS.supports === 'function' &&
			CSS.supports('(animation-timeline: view()) and (animation-range: entry)')
		) {
			nativeScrollDriven = true;
			shown = true;
			return;
		}

		// Immediately reveal if already inside/near viewport
		const checkVisible = () => {
			if (!el || shown) return;
			const rect = el.getBoundingClientRect();
			if (rect.top <= window.innerHeight + 120 && rect.bottom >= -120) {
				shown = true;
			}
		};
		checkVisible();
		if (shown) return;

		const io = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					shown = true;
					io.disconnect();
				}
			},
			{ threshold: 0.01, rootMargin: '120px 0px 120px 0px' },
		);
		io.observe(el);

		const onHash = () => {
			shown = true;
			io.disconnect();
		};
		window.addEventListener('hashchange', onHash, { passive: true });
		window.addEventListener('scroll', checkVisible, { passive: true });

		// Safety net so tall sections can never stay hidden at opacity: 0
		const timer = window.setTimeout(() => {
			shown = true;
			io.disconnect();
		}, 900);

		return () => {
			io.disconnect();
			window.removeEventListener('hashchange', onHash);
			window.removeEventListener('scroll', checkVisible);
			window.clearTimeout(timer);
		};
	});
</script>

<div
	bind:this={el}
	data-slot="reveal"
	data-preset={preset}
	data-scroll-reveal={mode === 'scroll-driven' ? preset : undefined}
	data-revealed={shown ? 'true' : 'false'}
	class={cn(
		mode === 'scroll-driven' && nativeScrollDriven
			? 'will-change-transform'
			: [
					'transition-[opacity,transform,clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
					shown || immediate ? 'opacity-100 translate-x-0 translate-y-0 scale-100' : PRESET_HIDDEN_CLASSES[preset],
				],
		className,
	)}
	style={delayMs && !(mode === 'scroll-driven' && nativeScrollDriven) ? `transition-delay: ${delayMs}ms;` : undefined}
>
	{@render children?.()}
</div>
