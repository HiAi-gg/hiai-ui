<!--
  @hiai-gg/hiai-ui/studio — SaveStatusIndicator
  Clear save/publish/conflict state chip for Studio headers.
-->
<script lang="ts">
	import { AlertCircle, Check, CloudOff, Loader2, RefreshCw } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export type SaveStatus = 'saved' | 'saving' | 'dirty' | 'conflict' | 'error' | 'offline';

	let {
		status = 'saved',
		revision,
		message,
		onRetry,
		class: className = '',
	}: {
		status?: SaveStatus;
		revision?: number;
		message?: string;
		onRetry?: () => void;
		class?: string;
	} = $props();
</script>

<div
	role="status"
	data-slot="save-status-indicator"
	data-status={status}
	class={cn(
		'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium',
		status === 'saved' && 'border-success/35 bg-success/10 text-success',
		status === 'saving' && 'border-border bg-muted text-muted-foreground',
		status === 'dirty' && 'border-warning/40 bg-warning/10 text-warning',
		(status === 'conflict' || status === 'error') && 'border-destructive/40 bg-destructive/10 text-destructive',
		status === 'offline' && 'border-border bg-muted text-muted-foreground',
		className,
	)}
>
	{#if status === 'saved'}
		<Check class="h-3 w-3" aria-hidden="true" />
		<span>Saved{revision !== undefined ? ` · r${revision}` : ''}</span>
	{:else if status === 'saving'}
		<Loader2 class="h-3 w-3 animate-spin" aria-hidden="true" />
		<span>Saving…</span>
	{:else if status === 'dirty'}
		<span>Unsaved changes</span>
	{:else if status === 'conflict'}
		<AlertCircle class="h-3 w-3" aria-hidden="true" />
		<span>{message ?? 'Revision conflict'}</span>
	{:else if status === 'offline'}
		<CloudOff class="h-3 w-3" aria-hidden="true" />
		<span>Offline</span>
	{:else}
		<AlertCircle class="h-3 w-3" aria-hidden="true" />
		<span>{message ?? 'Save failed'}</span>
	{/if}

	{#if (status === 'error' || status === 'conflict') && onRetry}
		<button type="button" onclick={onRetry} class="ml-1 inline-flex items-center gap-0.5 underline">
			<RefreshCw class="h-2.5 w-2.5" aria-hidden="true" />
			<span>Retry</span>
		</button>
	{/if}
</div>
