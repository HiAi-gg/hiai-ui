<!--
  @hiai-gg/hiai-ui/fx — MeshBackdrop
  Layered aurora/mesh ambient gradient backdrop driven by active theme CSS tokens.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	interface Props {
		animated?: boolean;
		intensity?: 'subtle' | 'vivid';
		class?: string;
	}

	let { animated = true, intensity = 'vivid', class: className = '' }: Props = $props();
	const alpha = $derived(intensity === 'vivid' ? 46 : 22);
</script>

<div
	aria-hidden="true"
	data-slot="mesh-backdrop"
	class={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
>
	<div
		class={cn('hiai-mesh-orb absolute -left-1/4 -top-1/4 h-[75%] w-[65%] rounded-full blur-3xl', animated && 'hiai-mesh-float-a')}
		style="background: color-mix(in srgb, var(--primary) {alpha}%, transparent);"
	></div>
	<div
		class={cn('hiai-mesh-orb absolute -right-1/4 top-0 h-[70%] w-[60%] rounded-full blur-3xl', animated && 'hiai-mesh-float-b')}
		style="background: color-mix(in srgb, var(--accent) 85%, var(--primary) {alpha}%);"
	></div>
	<div
		class={cn('hiai-mesh-orb absolute -bottom-1/4 left-1/4 h-[65%] w-[55%] rounded-full blur-3xl', animated && 'hiai-mesh-float-a')}
		style="background: color-mix(in srgb, var(--violet, #8b5cf6) {alpha}%, transparent); animation-delay: -5s;"
	></div>
</div>

<style>
	.hiai-mesh-float-a {
		animation: hiai-mesh-a 14s ease-in-out infinite alternate;
	}
	.hiai-mesh-float-b {
		animation: hiai-mesh-b 18s ease-in-out infinite alternate;
	}
	@keyframes hiai-mesh-a {
		from { transform: translate3d(0, 0, 0) scale(1); }
		to { transform: translate3d(10%, 8%, 0) scale(1.12); }
	}
	@keyframes hiai-mesh-b {
		from { transform: translate3d(0, 0, 0) scale(1.05); }
		to { transform: translate3d(-12%, 10%, 0) scale(0.95); }
	}
	@media (prefers-reduced-motion: reduce) {
		.hiai-mesh-float-a,
		.hiai-mesh-float-b {
			animation: none;
		}
	}
</style>
