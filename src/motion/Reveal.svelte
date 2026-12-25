<!--
  @hiai-gg/hiai-ui/motion — Reveal (IntersectionObserver fade/rise, reduced-motion safe)
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		delayMs?: number;
		children?: Snippet;
		class?: string;
	}

	let { delayMs = 0, children, class: className = '' }: Props = $props();
	let el = $state<HTMLDivElement | null>(null);
	let shown = $state(false);

	$effect(() => {
		if (typeof window === 'undefined' || !el) return;
		if (
			window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
			typeof IntersectionObserver === 'undefined'
		) {
			shown = true;
			return;
		}
		const io = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					shown = true;
					io.disconnect();
				}
			},
			{ threshold: 0.1 },
		);
		io.observe(el);
		return () => io.disconnect();
	});
</script>

<div
	bind:this={el}
	data-slot="reveal"
	class={cn(
		'transition-all duration-500 ease-out',
		shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
		className,
	)}
	style={delayMs ? `transition-delay: ${delayMs}ms;` : undefined}
>
	{@render children?.()}
</div>
