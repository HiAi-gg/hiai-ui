<!--
  @hiai-gg/hiai-ui/motion — Tilt3dCard
  Pointer-reactive 3D perspective card with specular glare highlight (reduced-motion safe).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		maxTilt?: number;
		glare?: boolean;
		children?: Snippet;
		class?: string;
	}

	let { maxTilt = 10, glare = true, children, class: className = '' }: Props = $props();
	let cardEl = $state<HTMLDivElement | null>(null);
	let rx = $state(0);
	let ry = $state(0);
	let gx = $state(50);
	let gy = $state(50);
	let hovering = $state(false);

	function reducedMotion(): boolean {
		return (
			typeof window !== 'undefined' &&
			Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
		);
	}

	function handleMove(e: PointerEvent) {
		if (!cardEl || reducedMotion()) return;
		const rect = cardEl.getBoundingClientRect();
		const px = (e.clientX - rect.left) / rect.width;
		const py = (e.clientY - rect.top) / rect.height;
		ry = (px - 0.5) * 2 * maxTilt;
		rx = (0.5 - py) * 2 * maxTilt;
		gx = Math.round(px * 100);
		gy = Math.round(py * 100);
		hovering = true;
	}

	function handleLeave() {
		rx = 0;
		ry = 0;
		hovering = false;
	}
</script>

<div
	bind:this={cardEl}
	data-slot="tilt-3d-card"
	role="group"
	onpointermove={handleMove}
	onpointerleave={handleLeave}
	class={cn(
		'hiai-surface relative overflow-hidden p-5 transition-transform duration-200 ease-out will-change-transform',
		className,
	)}
	style="transform: perspective(900px) rotateX({rx.toFixed(2)}deg) rotateY({ry.toFixed(2)}deg) {hovering ? 'scale3d(1.015, 1.015, 1)' : 'scale3d(1, 1, 1)'};"
>
	{#if glare}
		<div
			aria-hidden="true"
			class="pointer-events-none absolute inset-0 transition-opacity duration-200"
			style="opacity: {hovering ? 1 : 0}; background: radial-gradient(circle at {gx}% {gy}%, rgb(255 255 255 / 0.28) 0%, transparent 58%);"
		></div>
	{/if}
	<div class="relative z-10">
		{@render children?.()}
	</div>
</div>
