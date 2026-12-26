<!--
  @hiai-gg/hiai-ui/directory — DirectoryResourceCard
  Resource/program card distinguishing open, closing_soon, rolling, closed, and unknown intake states.
  Hides/disables Apply action when intake is closed, unknown, or past deadline.
-->
<script lang="ts">
	import { ExternalLink, Clock } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export type ResourceIntakeStatus = 'open' | 'closing_soon' | 'closed' | 'rolling' | 'unknown';

	export interface DirectoryResourceData {
		id: string;
		title: string;
		resourceType: string;
		region: string;
		terms: string;
		benefitLabel?: string;
		deadlineAt: string | null;
		intakeStatus: ResourceIntakeStatus;
		sourceName: string;
		sourceUrl: string;
		applyUrl?: string;
		verifiedAt: string;
	}

	let {
		entry,
		class: className = '',
	}: {
		entry: DirectoryResourceData;
		class?: string;
	} = $props();

	const canApply = $derived.by(() => {
		if (entry.intakeStatus === 'closed' || entry.intakeStatus === 'unknown') return false;
		if (entry.deadlineAt) {
			const dt = new Date(entry.deadlineAt);
			if (!Number.isNaN(dt.getTime()) && dt.getTime() < Date.now()) return false;
		}
		return true;
	});

	const statusLabel = $derived(
		entry.intakeStatus === 'rolling'
			? 'Rolling intake'
			: entry.intakeStatus === 'closing_soon'
				? 'Closing soon'
				: entry.intakeStatus === 'open'
					? 'Open'
					: entry.intakeStatus === 'closed'
						? 'Closed'
						: 'Status unknown',
	);
</script>

<article class={cn('hiai-surface flex flex-col justify-between gap-3 p-4 text-xs', className)} data-slot="directory-resource-card">
	<div class="space-y-2">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<span class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
				{entry.resourceType} · {entry.region}
			</span>
			<span
				data-intake-status={entry.intakeStatus}
				class={cn(
					'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
					entry.intakeStatus === 'open' || entry.intakeStatus === 'rolling'
						? 'border-success/40 bg-success/10 text-success'
						: entry.intakeStatus === 'closing_soon'
							? 'border-warning/40 bg-warning/10 text-warning'
							: 'border-border bg-muted text-muted-foreground',
				)}
			>
				{statusLabel}
			</span>
		</div>

		<h3 class="text-sm font-bold text-foreground">{entry.title}</h3>
		<p class="leading-relaxed text-muted-foreground">{entry.terms}</p>
		{#if entry.benefitLabel}
			<div class="font-semibold text-foreground">{entry.benefitLabel}</div>
		{/if}
		<div class="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
			<span class="inline-flex items-center gap-1">
				<Clock class="h-3 w-3" aria-hidden="true" />
				{entry.deadlineAt ? `Deadline: ${entry.deadlineAt}` : entry.intakeStatus === 'rolling' ? 'No closing date' : 'Deadline unconfirmed'}
			</span>
			<span>Verified {entry.verifiedAt}</span>
		</div>
	</div>

	<div class="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
		<a href={entry.sourceUrl} target="_blank" rel="noopener noreferrer" class="text-[11px] text-muted-foreground underline hover:text-foreground">
			Source: {entry.sourceName}
		</a>
		{#if canApply && entry.applyUrl}
			<a
				href={entry.applyUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-primary px-3 py-1.5 font-semibold text-primary-foreground hover:opacity-90"
			>
				<span>Apply</span>
				<ExternalLink class="h-3 w-3" aria-hidden="true" />
			</a>
		{:else}
			<span class="rounded-[var(--radius-control)] border border-border bg-muted px-2.5 py-1 text-[11px] text-muted-foreground">
				Submissions unavailable
			</span>
		{/if}
	</div>
</article>
