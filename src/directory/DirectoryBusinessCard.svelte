<!--
  @hiai-gg/hiai-ui/directory — DirectoryBusinessCard
  Local business/service entry card with languages, optional geo/city, contacts, and verified date.
-->
<script lang="ts">
	import { Globe, Mail, MapPin, Phone } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface DirectoryBusinessData {
		id: string;
		name: string;
		category: string;
		city: string;
		region?: string;
		country: string;
		languages: ReadonlyArray<string>;
		summary?: string;
		contacts?: {
			phone?: string;
			email?: string;
			website?: string;
		};
		verifiedAt: string;
	}

	let {
		entry,
		class: className = '',
	}: {
		entry: DirectoryBusinessData;
		class?: string;
	} = $props();
</script>

<article class={cn('hiai-surface flex flex-col justify-between gap-3 p-4 text-xs', className)} data-slot="directory-business-card">
	<div class="space-y-2">
		<div class="flex items-start justify-between gap-2">
			<div>
				<span class="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-foreground">
					{entry.category}
				</span>
				<h3 class="mt-1.5 text-sm font-bold text-foreground">{entry.name}</h3>
			</div>
			<span class="shrink-0 font-mono text-[10px] text-muted-foreground">Verified {entry.verifiedAt}</span>
		</div>
		<div class="flex items-center gap-1 text-muted-foreground">
			<MapPin class="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
			<span>{entry.city}{entry.region ? `, ${entry.region}` : ''} · {entry.country}</span>
		</div>
		{#if entry.summary}
			<p class="leading-relaxed text-muted-foreground">{entry.summary}</p>
		{/if}
		{#if entry.languages.length > 0}
			<div class="flex flex-wrap gap-1">
				{#each entry.languages as lang (lang)}
					<span class="rounded border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] uppercase text-foreground">{lang}</span>
				{/each}
			</div>
		{/if}
	</div>

	<div class="flex flex-wrap items-center gap-2 border-t border-border pt-2.5">
		{#if entry.contacts?.phone}
			<a href={`tel:${entry.contacts.phone}`} class="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border px-2.5 py-1 font-medium hover:border-primary hover:text-primary">
				<Phone class="h-3 w-3" aria-hidden="true" />
				<span>Call</span>
			</a>
		{/if}
		{#if entry.contacts?.email}
			<a href={`mailto:${entry.contacts.email}`} class="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border px-2.5 py-1 font-medium hover:border-primary hover:text-primary">
				<Mail class="h-3 w-3" aria-hidden="true" />
				<span>Email</span>
			</a>
		{/if}
		{#if entry.contacts?.website}
			<a href={entry.contacts.website} target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-primary px-2.5 py-1 font-semibold text-primary-foreground hover:opacity-90">
				<Globe class="h-3 w-3" aria-hidden="true" />
				<span>Website</span>
			</a>
		{/if}
	</div>
</article>
