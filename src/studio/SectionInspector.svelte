<!--
  @hiai-gg/hiai-ui/studio — SectionInspector
  Quick mode (heading, body, image URL, CTA link, variant) with collapsible Advanced settings.
-->
<script lang="ts">
	import { ChevronDown, ChevronRight } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface InspectorValues {
		heading: string;
		body: string;
		imageUrl: string;
		ctaLabel: string;
		ctaHref: string;
		variant: string;
		anchorId?: string;
		customNote?: string;
	}

	let {
		values = $bindable<InspectorValues>({
			heading: '',
			body: '',
			imageUrl: '',
			ctaLabel: '',
			ctaHref: '',
			variant: 'v1',
		}),
		variants = ['v1', 'v2'],
		onChange,
		class: className = '',
	}: {
		values?: InspectorValues;
		variants?: ReadonlyArray<string>;
		onChange?: (next: InspectorValues) => void;
		class?: string;
	} = $props();

	let advancedOpen = $state(false);

	function emit() {
		onChange?.({ ...values });
	}
</script>

<div class={cn('hiai-surface space-y-3 p-4 text-xs', className)} data-slot="section-inspector">
	<div class="text-xs font-bold uppercase tracking-wide text-muted-foreground">Quick Edit</div>

	<label class="block space-y-1">
		<span class="font-medium text-foreground">Heading</span>
		<input
			bind:value={values.heading}
			oninput={emit}
			class="h-8 w-full rounded-[var(--radius-control)] border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
		/>
	</label>

	<label class="block space-y-1">
		<span class="font-medium text-foreground">Text</span>
		<textarea
			bind:value={values.body}
			oninput={emit}
			rows={2}
			class="w-full rounded-[var(--radius-control)] border border-input bg-background px-2.5 py-1.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
		></textarea>
	</label>

	<div class="grid gap-2.5 sm:grid-cols-2">
		<label class="block space-y-1">
			<span class="font-medium text-foreground">Image URL</span>
			<input
				bind:value={values.imageUrl}
				oninput={emit}
				placeholder="https://…"
				class="h-8 w-full rounded-[var(--radius-control)] border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			/>
		</label>
		<label class="block space-y-1">
			<span class="font-medium text-foreground">Link</span>
			<input
				bind:value={values.ctaHref}
				oninput={emit}
				placeholder="/collection"
				class="h-8 w-full rounded-[var(--radius-control)] border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			/>
		</label>
	</div>

	<div class="space-y-1">
		<span class="font-medium text-foreground">Variant</span>
		<div class="flex flex-wrap gap-1.5">
			{#each variants as v (v)}
				<button
					type="button"
					aria-pressed={values.variant === v}
					onclick={() => { values.variant = v; emit(); }}
					class={cn(
						'rounded-[var(--radius-control)] border px-2.5 py-1 text-[11px] font-semibold transition-colors',
						values.variant === v
							? 'border-primary bg-primary text-primary-foreground'
							: 'border-border bg-card text-foreground hover:bg-muted',
					)}
				>{v}</button>
			{/each}
		</div>
	</div>

	<button
		type="button"
		aria-expanded={advancedOpen}
		onclick={() => (advancedOpen = !advancedOpen)}
		class="inline-flex items-center gap-1 pt-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
	>
		{#if advancedOpen}
			<ChevronDown class="h-3.5 w-3.5" aria-hidden="true" />
		{:else}
			<ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
		{/if}
		<span>Advanced settings</span>
	</button>

	{#if advancedOpen}
		<div class="grid gap-2.5 border-t border-border pt-2.5 sm:grid-cols-2">
			<label class="block space-y-1">
				<span class="font-medium text-foreground">Anchor ID</span>
				<input
					bind:value={values.anchorId}
					oninput={emit}
					placeholder="hero"
					class="h-8 w-full rounded-[var(--radius-control)] border border-input bg-background px-2.5 font-mono text-xs text-foreground"
				/>
			</label>
			<label class="block space-y-1">
				<span class="font-medium text-foreground">Editor note</span>
				<input
					bind:value={values.customNote}
					oninput={emit}
					placeholder="Internal note"
					class="h-8 w-full rounded-[var(--radius-control)] border border-input bg-background px-2.5 text-xs text-foreground"
				/>
			</label>
		</div>
	{/if}
</div>
