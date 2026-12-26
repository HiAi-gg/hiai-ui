<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Info, CheckCircle2, AlertTriangle, AlertCircle, X } from 'lucide-svelte';
	import { cn } from '../../../lib/utils.js';

	interface Props {
		variant?: 'default' | 'info' | 'success' | 'warning' | 'destructive';
		title?: string;
		dismissible?: boolean;
		onDismiss?: () => void;
		children?: Snippet;
		class?: string;
	}

	let {
		variant = 'default',
		title,
		dismissible = false,
		onDismiss,
		children,
		class: className = '',
	}: Props = $props();

	let dismissed = $state(false);

	const tone = $derived(
		variant === 'success'
			? 'border-success/40 bg-success/10'
			: variant === 'warning'
				? 'border-warning/40 bg-warning/10'
				: variant === 'destructive'
					? 'border-destructive/40 bg-destructive/10 text-destructive'
					: variant === 'info'
						? 'border-info/40 bg-info/10'
						: 'border-border bg-card',
	);
</script>

{#if !dismissed}
	<div
		role={variant === 'destructive' ? 'alert' : 'status'}
		data-slot="alert"
		class={cn('relative flex gap-3 rounded-[var(--radius-card)] border p-4 text-sm', tone, className)}
	>
		<div class="mt-0.5 shrink-0" aria-hidden="true">
			{#if variant === 'success'}
				<CheckCircle2 class="h-4 w-4 text-success" />
			{:else if variant === 'warning'}
				<AlertTriangle class="h-4 w-4 text-warning" />
			{:else if variant === 'destructive'}
				<AlertCircle class="h-4 w-4 text-destructive" />
			{:else}
				<Info class="h-4 w-4 text-info" />
			{/if}
		</div>
		<div class="flex-1 space-y-1">
			{#if title}
				<div class="font-semibold leading-none">{title}</div>
			{/if}
			<div class="text-sm opacity-90">{@render children?.()}</div>
		</div>
		{#if dismissible}
			<button
				type="button"
				onclick={() => {
					dismissed = true;
					onDismiss?.();
				}}
				aria-label="Dismiss alert"
				class="shrink-0 rounded p-0.5 opacity-60 hover:opacity-100"
			>
				<X class="h-4 w-4" aria-hidden="true" />
			</button>
		{/if}
	</div>
{/if}
