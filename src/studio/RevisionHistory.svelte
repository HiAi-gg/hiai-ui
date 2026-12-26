<!--
  @hiai-gg/hiai-ui/studio — RevisionHistory & PublishErrorBanner
-->
<script lang="ts">
	import { History, RotateCcw } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface RevisionEntry {
		revision: number;
		status: 'draft' | 'published' | 'archived' | 'rolled_back';
		createdAt: string;
		note?: string;
	}

	let {
		revisions,
		currentRevision,
		onRollback,
		class: className = '',
	}: {
		revisions: ReadonlyArray<RevisionEntry>;
		currentRevision?: number;
		onRollback?: (revision: number) => void;
		class?: string;
	} = $props();
</script>

<div class={cn('space-y-1.5', className)} data-slot="revision-history">
	<div class="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
		<History class="h-3.5 w-3.5" aria-hidden="true" />
		<span>Revision History</span>
	</div>
	<ul class="space-y-1.5">
		{#each revisions as rev (rev.revision)}
			{@const isCurrent = rev.revision === currentRevision}
			<li class="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs">
				<div class="min-w-0">
					<div class="flex items-center gap-2">
						<span class="font-mono font-bold text-foreground">r{rev.revision}</span>
						<span class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold capitalize text-muted-foreground">
							{rev.status.replace('_', ' ')}
						</span>
					</div>
					<div class="truncate text-[10px] text-muted-foreground">{rev.note ?? rev.createdAt}</div>
				</div>
				{#if !isCurrent && onRollback}
					<button
						type="button"
						onclick={() => onRollback?.(rev.revision)}
						class="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-control)] border border-border px-2 py-1 text-[11px] font-medium hover:border-primary hover:text-primary"
					>
						<RotateCcw class="h-3 w-3" aria-hidden="true" />
						<span>Restore</span>
					</button>
				{/if}
			</li>
		{/each}
	</ul>
</div>
