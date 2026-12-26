<!--
  @hiai-gg/hiai-ui/motion — Reveal (IntersectionObserver fade/rise, reduced-motion & tall-section safe)
  Never traps tall sections (like editors or large galleries) at opacity: 0.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		delayMs?: number;
		immediate?: boolean;
		children?: Snippet;
		class?: string;
	}

	let { delayMs = 0, immediate = false, children, class: className = '' }: Props = $props();
	let el = $state<HTMLDivElement | null>(null);
	let shown = $state(false);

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
	data-revealed={shown ? 'true' : 'false'}
	class={cn(
		'transition-all duration-500 ease-out',
		shown || immediate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
		className,
	)}
	style={delayMs ? `transition-delay: ${delayMs}ms;` : undefined}
>
	{@render children?.()}
</div>
