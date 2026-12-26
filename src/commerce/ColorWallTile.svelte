<!--
  @hiai-gg/hiai-ui/commerce — ColorWallTile
  High-contrast split-hero & touching color-block wall tiles (guaranteed black ink #000 on bright tones).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	export type ColorWallTone = 'orange' | 'lime' | 'lilac' | 'sky' | 'pink' | 'amber' | 'mint';

	const TONE_HEX: Readonly<Record<ColorWallTone, string>> = {
		orange: '#FE3A00',
		lime: '#E2F952',
		lilac: '#C9B6FF',
		sky: '#9AD0FF',
		pink: '#FFB3D1',
		amber: '#FFC84A',
		mint: '#8FE3C0',
	};

	interface Props {
		variant?: 'split-hero' | 'tone-tile';
		tone?: ColorWallTone;
		meta?: string;
		title: string;
		lead?: string;
		ctaLabel?: string;
		href?: string;
		onAction?: () => void;
		media?: Snippet;
		class?: string;
	}

	let {
		variant = 'tone-tile',
		tone = 'lime',
		meta,
		title,
		lead,
		ctaLabel,
		href,
		onAction,
		media,
		class: className = '',
	}: Props = $props();
</script>

{#if variant === 'split-hero'}
	<div
		data-slot="color-wall-split-hero"
		class={cn('grid overflow-hidden bg-black text-white md:grid-cols-2', className)}
	>
		<div class="relative min-h-[220px] overflow-hidden md:min-h-[320px]">
			{#if media}
				{@render media()}
			{:else}
				<div
					class="h-full w-full"
					style="background: linear-gradient(135deg, #FE3A00 0%, #1A1A1A 55%, #E2F952 100%);"
				></div>
			{/if}
		</div>
		<div class="flex flex-col items-start justify-end gap-4 p-6 sm:p-10">
			{#if meta}
				<p class="mb-auto font-mono text-xs font-bold uppercase tracking-[0.14em] text-white/80">{meta}</p>
			{/if}
			<h3 class="text-4xl font-extrabold leading-[0.88] tracking-tight sm:text-6xl">{title}</h3>
			{#if lead}
				<p class="max-w-md text-sm leading-relaxed text-white/85">{lead}</p>
			{/if}
			{#if ctaLabel}
				{#if href}
					<a href={href} class="inline-flex min-h-[48px] items-center rounded-full bg-[#FE3A00] px-6 text-sm font-extrabold text-black transition-colors hover:bg-white">
						{ctaLabel}
					</a>
				{:else}
					<button
						type="button"
						onclick={onAction}
						class="inline-flex min-h-[48px] items-center rounded-full bg-[#FE3A00] px-6 text-sm font-extrabold text-black transition-colors hover:bg-white"
					>
						{ctaLabel}
					</button>
				{/if}
			{/if}
		</div>
	</div>
{:else}
	<div
		data-slot="color-wall-tile"
		data-tone={tone}
		class={cn('flex min-h-[180px] flex-col justify-between p-5 text-black transition-transform duration-150 hover:z-10 hover:scale-[1.01]', className)}
		style="background-color: {TONE_HEX[tone]};"
	>
		{#if meta}
			<span class="font-mono text-[11px] font-bold uppercase tracking-[0.12em]">{meta}</span>
		{/if}
		<div class="space-y-1.5 pt-4">
			<h4 class="text-2xl font-extrabold leading-none tracking-tight">{title}</h4>
			{#if lead}
				<p class="text-xs font-medium leading-snug">{lead}</p>
			{/if}
		</div>
		{#if ctaLabel}
			<button
				type="button"
				onclick={onAction}
				class="mt-4 inline-flex w-fit items-center rounded-full border-2 border-black px-4 py-1.5 text-xs font-extrabold transition-colors hover:bg-black hover:text-white"
			>
				{ctaLabel}
			</button>
		{/if}
	</div>
{/if}
