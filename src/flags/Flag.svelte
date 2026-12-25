<!--
  @hiai-gg/hiai-ui — Flag
  Vendored round SVG flags (zero external CDN calls).
  Strips duplicate circular <mask id="a"> inside inline SVGs and clips via CSS border-radius
  so multiple <Flag /> instances on the same page never collide on DOM IDs.
-->
<script lang="ts">
	import { flagCountry, flagEmoji } from './catalog.js';
	import { FLAG_SVG } from './svg-data.js';

	interface Props {
		code: string;
		label?: string;
		class?: string;
		variant?: 'round' | 'emoji';
		size?: number;
		decorative?: boolean;
	}

	let {
		code,
		label,
		class: className = '',
		variant = 'round',
		size = 18,
		decorative = false,
	}: Props = $props();

	const iso = $derived((flagCountry(code) || code).trim().toLowerCase());
	const rawSvg = $derived(FLAG_SVG[iso] || '');
	const safeSvg = $derived(
		rawSvg
			? rawSvg
					.replace(/<mask[^>]*>.*?<\/mask>/g, '')
					.replace(/\s+mask="url\(#[^)]+\)"/g, '')
					.replace('<svg', `<svg width="${size}" height="${size}" style="display:block;width:100%;height:100%;"`)
			: '',
	);
	const emoji = $derived(flagEmoji(code));
</script>

{#if variant === 'emoji' || !safeSvg}
	<span
		class={className}
		role={decorative ? undefined : 'img'}
		aria-hidden={decorative ? 'true' : undefined}
		aria-label={decorative ? undefined : (label || code)}
		data-flag={iso}
		data-flag-variant="emoji"
		style="display: inline-flex; align-items: center; justify-content: center; line-height: 1; font-size: {size}px;"
	>
		{emoji}
	</span>
{:else}
	<span
		class={className}
		role={decorative ? undefined : 'img'}
		aria-hidden={decorative ? 'true' : undefined}
		aria-label={decorative ? undefined : (label || code)}
		data-flag={iso}
		data-flag-variant="round"
		style="display: inline-flex; flex-shrink: 0; width: {size}px; height: {size}px; border-radius: 9999px; overflow: hidden; line-height: 0;"
	>
		{@html safeSvg}
	</span>
{/if}
