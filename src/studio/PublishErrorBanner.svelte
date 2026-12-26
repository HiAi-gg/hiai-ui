<!--
  @hiai-gg/hiai-ui/studio — PublishErrorBanner
  Displays failed publish/domain stage, error message, correlation operationId,
  and an optional Retry trigger when the failure is retryable.
-->
<script lang="ts">
	import { AlertTriangle, RefreshCw } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	let {
		stage,
		message,
		operationId,
		retryable = true,
		onRetry,
		class: className = '',
	}: {
		stage: string;
		message: string;
		operationId?: string;
		retryable?: boolean;
		onRetry?: () => void;
		class?: string;
	} = $props();
</script>

<div
	role="alert"
	data-slot="publish-error-banner"
	class={cn(
		'flex flex-wrap items-start justify-between gap-3 rounded-[var(--radius-control)] border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-foreground',
		className,
	)}
>
	<div class="flex items-start gap-2.5">
		<AlertTriangle class="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
		<div class="space-y-0.5">
			<div class="font-bold text-destructive">Publish failed at stage: <span class="font-mono">{stage}</span></div>
			<p class="text-muted-foreground">{message}</p>
			{#if operationId}
				<div class="font-mono text-[10px] text-muted-foreground">Operation ID: {operationId}</div>
			{/if}
		</div>
	</div>
	{#if retryable && onRetry}
		<button
			type="button"
			onclick={onRetry}
			class="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[var(--radius-control)] border border-destructive/40 bg-card px-3 font-semibold text-destructive hover:bg-destructive hover:text-destructive-foreground"
		>
			<RefreshCw class="h-3.5 w-3.5" aria-hidden="true" />
			<span>Retry</span>
		</button>
	{/if}
</div>
