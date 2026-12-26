<!--
  @hiai-gg/hiai-ui — Flag
  Vendored inline SVG flags (zero external CDN calls).
  Supports shapes (`round`, `square`, `rect`) and finishes (`flat`, `glass`).
  Strips duplicate circular <mask id="a"> inside inline SVGs and clips via CSS border-radius
  so multiple <Flag /> instances on the same page never collide on DOM IDs.
-->
<script lang="ts">
	import { flagCountry, flagEmoji } from './catalog.js';
	import { FLAG_SVG } from './svg-data.js';

	export type FlagShape = 'round' | 'square' | 'rect';
	export type FlagFinish = 'flat' | 'glass';

	interface Props {
		code: string;
		label?: string;
		class?: string;
		variant?: 'round' | 'emoji';
		shape?: FlagShape;
		finish?: FlagFinish;
		size?: number;
		decorative?: boolean;
	}

	let {
		code,
		label,
		class: className = '',
		variant = 'round',
		shape = 'round',
		finish = 'flat',
		size = 18,
		decorative = false,
	}: Props = $props();

	const iso = $derived((flagCountry(code) || code).trim().toLowerCase());
	const width = $derived(shape === 'rect' ? Math.round(size * 1.42) : size);
	const height = $derived(size);
	const radius = $derived(
		shape === 'round'
			? '9999px'
			: shape === 'square'
				? `${Math.max(3, Math.round(size * 0.2))}px`
				: `${Math.max(3, Math.round(size * 0.16))}px`,
	);

	const rawSvg = $derived(FLAG_SVG[iso] || '');
	const safeSvg = $derived(
		rawSvg
			? rawSvg
					.replace(/<mask[^>]*>.*?<\/mask>/g, '')
					.replace(/\s+mask="url\(#[^)]+\)"/g, '')
					.replace(
						'<svg',
						`<svg width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" style="display:block;width:100%;height:100%;"`,
					)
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
		class="hiai-flag {finish === 'glass' ? 'hiai-flag-glass' : ''} {className}"
		role={decorative ? undefined : 'img'}
		aria-hidden={decorative ? 'true' : undefined}
		aria-label={decorative ? undefined : (label || code)}
		data-flag={iso}
		data-flag-variant="round"
		data-flag-shape={shape}
		data-flag-finish={finish}
		style="position: relative; display: inline-flex; flex-shrink: 0; width: {width}px; height: {height}px; border-radius: {radius}; overflow: hidden; line-height: 0; {finish === 'glass'
			? 'box-shadow: 0 2px 6px rgb(0 0 0 / 0.22), inset 0 1px 1.5px rgb(255 255 255 / 0.8), inset 0 -1px 1.5px rgb(0 0 0 / 0.25); outline: 1px solid rgb(255 255 255 / 0.45); outline-offset: -1px;'
			: ''}"
	>
		{@html safeSvg}
		{#if finish === 'glass'}
			<span
				aria-hidden="true"
				style="position: absolute; inset: 0; pointer-events: none; border-radius: inherit; background: linear-gradient(145deg, rgb(255 255 255 / 0.58) 0%, rgb(255 255 255 / 0.16) 42%, rgb(255 255 255 / 0) 52%, rgb(0 0 0 / 0.12) 100%); box-shadow: inset 0 1px 1px rgb(255 255 255 / 0.85), inset 0 -1px 1px rgb(0 0 0 / 0.22);"
			></span>
		{/if}
	</span>
{/if}
