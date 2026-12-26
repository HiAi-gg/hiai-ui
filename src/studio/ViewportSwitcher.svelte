<!--
  @hiai-gg/hiai-ui/studio — ViewportSwitcher
  Preset viewport width switcher (360 / 390 / 768 / 1440 px) for live Studio preview.
-->
<script lang="ts">
	import { Monitor, Smartphone, Tablet } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export type PreviewViewport = 360 | 390 | 768 | 1440;

	const PRESETS: ReadonlyArray<{ width: PreviewViewport; label: string; kind: 'phone' | 'tablet' | 'desktop' }> = [
		{ width: 360, label: '360px', kind: 'phone' },
		{ width: 390, label: '390px', kind: 'phone' },
		{ width: 768, label: '768px', kind: 'tablet' },
		{ width: 1440, label: '1440px', kind: 'desktop' },
	];

	let {
		value = $bindable<PreviewViewport>(1440),
		onchange,
		class: className = '',
	}: {
		value?: PreviewViewport;
		onchange?: (w: PreviewViewport) => void;
		class?: string;
	} = $props();
</script>

<div
	role="group"
	aria-label="Preview viewport width"
	data-slot="viewport-switcher"
	class={cn('inline-flex max-w-full flex-wrap items-center gap-1 rounded-[var(--radius-control)] border border-border bg-muted/60 p-1', className)}
>
	{#each PRESETS as p (p.width)}
		{@const active = value === p.width}
		<button
			type="button"
			aria-pressed={active}
			onclick={() => { value = p.width; onchange?.(p.width); }}
			class={cn(
				'inline-flex items-center gap-1 rounded-[calc(var(--radius-control)-2px)] px-2 py-1 text-[11px] font-semibold transition-colors sm:gap-1.5 sm:px-2.5',
				active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
			)}
		>
			{#if p.kind === 'phone'}
				<Smartphone class="h-3.5 w-3.5" aria-hidden="true" />
			{:else if p.kind === 'tablet'}
				<Tablet class="h-3.5 w-3.5" aria-hidden="true" />
			{:else}
				<Monitor class="h-3.5 w-3.5" aria-hidden="true" />
			{/if}
			<span class="font-mono tabular-nums">{p.label}</span>
		</button>
	{/each}
</div>
