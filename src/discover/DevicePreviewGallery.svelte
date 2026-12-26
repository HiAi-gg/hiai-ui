<!--
  @hiai-gg/hiai-ui/discover — DevicePreviewGallery
  Phone + Desktop screenshot gallery with captions, source attribution, and view mode switch.
-->
<script lang="ts">
	import { Monitor, Smartphone } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface PreviewShot {
		device: 'phone' | 'desktop';
		url: string;
		alt: string;
		caption: string;
		source?: string;
	}

	let {
		shots,
		class: className = '',
	}: {
		shots: ReadonlyArray<PreviewShot>;
		class?: string;
	} = $props();

	let view = $state<'both' | 'desktop' | 'phone'>('both');
	const visible = $derived(view === 'both' ? shots : shots.filter((s) => s.device === view));
</script>

<div class={cn('space-y-3', className)} data-slot="device-preview-gallery">
	<div class="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-muted/60 p-1 text-[11px]">
		{#each [
			{ id: 'both', label: 'Both' },
			{ id: 'desktop', label: 'Desktop' },
			{ id: 'phone', label: 'Phone' },
		] as opt (opt.id)}
			<button
				type="button"
				aria-pressed={view === opt.id}
				onclick={() => (view = opt.id as 'both' | 'desktop' | 'phone')}
				class={cn(
					'inline-flex items-center gap-1 rounded-[calc(var(--radius-control)-2px)] px-2.5 py-1 font-semibold transition-colors',
					view === opt.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
				)}
			>
				{#if opt.id === 'desktop'}<Monitor class="h-3 w-3" aria-hidden="true" />{/if}
				{#if opt.id === 'phone'}<Smartphone class="h-3 w-3" aria-hidden="true" />{/if}
				<span>{opt.label}</span>
			</button>
		{/each}
	</div>

	<div class="grid gap-3 sm:grid-cols-2">
		{#each visible as shot (shot.url + shot.device)}
			<figure class="hiai-surface overflow-hidden p-2">
				<div class={cn('overflow-hidden rounded-[var(--radius-control)] bg-muted', shot.device === 'phone' ? 'mx-auto aspect-[9/16] max-h-80 max-w-[200px]' : 'aspect-[16/10]')}>
					<img src={shot.url} alt={shot.alt} class="h-full w-full object-cover" loading="lazy" />
				</div>
				<figcaption class="mt-2 flex items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground">
					<span>{shot.caption}</span>
					<span class="shrink-0 font-mono text-[10px] uppercase">{shot.device}</span>
				</figcaption>
			</figure>
		{/each}
	</div>
</div>
