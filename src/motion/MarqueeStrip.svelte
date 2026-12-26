<!--
  @hiai-gg/hiai-ui/motion — MarqueeStrip
  Infinite smooth CSS marquee with pause-on-hover and reduced-motion safety.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	interface Props {
		items: ReadonlyArray<string>;
		/** Duration in seconds for one full loop */
		speed?: number;
		reverse?: boolean;
		pauseOnHover?: boolean;
		class?: string;
	}

	let {
		items,
		speed = 26,
		reverse = false,
		pauseOnHover = true,
		class: className = '',
	}: Props = $props();
</script>

<div
	data-slot="marquee-strip"
	class={cn(
		'hiai-marquee relative w-full overflow-hidden border-y border-[var(--surface-border)] bg-[var(--surface-bg)] py-2.5 select-none',
		pauseOnHover && 'hiai-marquee-pause',
		className,
	)}
>
	<div
		class="hiai-marquee-track flex w-max shrink-0 items-center gap-6 pr-6"
		style="animation-duration: {speed}s; animation-direction: {reverse ? 'reverse' : 'normal'};"
	>
		{#each [0, 1] as copy (copy)}
			<div class="flex shrink-0 items-center gap-6" aria-hidden={copy === 1 ? 'true' : undefined}>
				{#each items as item, idx (`${copy}-${idx}`)}
					<span class="inline-flex items-center gap-2 whitespace-nowrap text-xs font-extrabold uppercase tracking-[0.14em] text-foreground">
						<span class="h-2 w-2 rounded-full bg-primary" aria-hidden="true"></span>
						<span>{item}</span>
					</span>
				{/each}
			</div>
		{/each}
	</div>
</div>

<style>
	.hiai-marquee-track {
		animation-name: hiai-marquee-scroll;
		animation-timing-function: linear;
		animation-iteration-count: infinite;
	}
	.hiai-marquee-pause:hover .hiai-marquee-track {
		animation-play-state: paused;
	}
	@keyframes hiai-marquee-scroll {
		0% { transform: translate3d(0, 0, 0); }
		100% { transform: translate3d(-50%, 0, 0); }
	}
	@media (prefers-reduced-motion: reduce) {
		.hiai-marquee-track {
			animation: none;
		}
	}
</style>
