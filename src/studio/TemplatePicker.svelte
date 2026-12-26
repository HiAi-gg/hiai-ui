<!--
  @hiai-gg/hiai-ui/studio — TemplatePicker
  Template cards with variant tags and thumbnail preview for Studio project creation.
-->
<script lang="ts">
	import { Check } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface TemplateOption {
		id: string;
		name: string;
		description: string;
		version: string;
		kind: string;
		variants?: ReadonlyArray<string>;
	}

	let {
		templates,
		selectedId = $bindable(''),
		onSelect,
		class: className = '',
	}: {
		templates: ReadonlyArray<TemplateOption>;
		selectedId?: string;
		onSelect?: (tpl: TemplateOption) => void;
		class?: string;
	} = $props();
</script>

<div class={cn('grid gap-3 sm:grid-cols-2 lg:grid-cols-3', className)} data-slot="template-picker">
	{#each templates as tpl (tpl.id)}
		{@const active = selectedId === tpl.id}
		<button
			type="button"
			aria-pressed={active}
			onclick={() => { selectedId = tpl.id; onSelect?.(tpl); }}
			class={cn(
				'hiai-surface flex flex-col justify-between gap-2 p-4 text-left transition-colors',
				active && 'border-primary ring-2 ring-ring',
			)}
		>
			<div class="space-y-1.5">
				<div class="flex items-center justify-between gap-2">
					<span class="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-foreground">
						{tpl.kind}
					</span>
					<span class="font-mono text-[10px] text-muted-foreground">v{tpl.version}</span>
				</div>
				<div class="flex items-center justify-between gap-2">
					<span class="text-sm font-bold text-foreground">{tpl.name}</span>
					{#if active}
						<Check class="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
					{/if}
				</div>
				<p class="text-xs leading-relaxed text-muted-foreground">{tpl.description}</p>
			</div>
			{#if tpl.variants?.length}
				<div class="flex flex-wrap gap-1 pt-1">
					{#each tpl.variants as v (v)}
						<span class="rounded border border-border bg-muted/50 px-1.5 py-0.5 text-[10px] text-muted-foreground">{v}</span>
					{/each}
				</div>
			{/if}
		</button>
	{/each}
</div>
