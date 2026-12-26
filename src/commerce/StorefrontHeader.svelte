<!--
  @hiai-gg/hiai-ui/commerce — StorefrontHeader
  Two clean storefront header variants:
    - `bold-grid`: structured utility header with market badge & crisp borders
    - `editorial`: calm centered serif/italic wordmark with minimal bookmark/menu controls
-->
<script lang="ts">
	import { Bookmark, Menu, Search } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	let {
		brandName = 'Atelier Nord',
		variant = 'bold-grid',
		savedCount = 0,
		marketLabel,
		onSearchClick,
		onSavedClick,
		onMenuClick,
		class: className = '',
	}: {
		brandName?: string;
		variant?: 'bold-grid' | 'editorial';
		savedCount?: number;
		marketLabel?: string;
		onSearchClick?: () => void;
		onSavedClick?: () => void;
		onMenuClick?: () => void;
		class?: string;
	} = $props();
</script>

<header
	data-slot="storefront-header"
	data-variant={variant}
	class={cn(
		'flex h-14 items-center justify-between gap-3 px-4',
		variant === 'editorial'
			? 'border-b border-border bg-primary text-primary-foreground'
			: 'border-b-2 border-foreground bg-card text-foreground',
		className,
	)}
>
	<div class="flex items-center gap-2">
		{#if onMenuClick}
			<button type="button" onclick={onMenuClick} aria-label="Open menu" class="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/10">
				<Menu class="h-4 w-4" aria-hidden="true" />
			</button>
		{/if}
		{#if variant === 'bold-grid'}
			<span class="text-sm font-black uppercase tracking-tight">{brandName}</span>
			{#if marketLabel}
				<span class="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-muted-foreground">{marketLabel}</span>
			{/if}
		{/if}
	</div>

	{#if variant === 'editorial'}
		<span class="font-serif text-lg italic tracking-wide">{brandName}</span>
	{/if}

	<div class="flex items-center gap-1.5">
		{#if onSearchClick}
			<button type="button" onclick={onSearchClick} aria-label="Search catalog" class="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/10">
				<Search class="h-4 w-4" aria-hidden="true" />
			</button>
		{/if}
		{#if onSavedClick}
			<button type="button" onclick={onSavedClick} aria-label={`Saved items (${savedCount})`} class="inline-flex h-8 items-center gap-1 rounded-full px-2 text-xs font-semibold hover:bg-black/10">
				<Bookmark class="h-4 w-4" aria-hidden="true" />
				<span class="font-mono tabular-nums">{savedCount}</span>
			</button>
		{/if}
	</div>
</header>
