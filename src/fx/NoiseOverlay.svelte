<!--
  @hiai-gg/hiai-ui/fx — NoiseOverlay
  Zero-asset SVG feTurbulence film-grain texture overlay (pure CSS/SVG, pointer-events-none).
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	interface Props {
		opacity?: number;
		fixed?: boolean;
		class?: string;
	}

	let { opacity = 0.045, fixed = false, class: className = '' }: Props = $props();
	const grainSvg =
		"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")";
</script>

<div
	aria-hidden="true"
	data-slot="noise-overlay"
	class={cn('pointer-events-none inset-0', fixed ? 'fixed z-[99]' : 'absolute', className)}
	style="opacity: {opacity}; background-image: {grainSvg}; background-repeat: repeat;"
></div>
