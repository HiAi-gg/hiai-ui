<script lang="ts">
	import { CheckCircle2, AlertCircle, Info, X } from 'lucide-svelte';
	import { cn } from '../../../lib/utils.js';

	interface Props {
		kind?: 'success' | 'error' | 'info';
		message?: string | null;
		dismissible?: boolean;
		onDismiss?: () => void;
		class?: string;
	}

	let {
		kind = 'info',
		message,
		dismissible = false,
		onDismiss,
		class: className = '',
	}: Props = $props();

	const tone = $derived(
		kind === 'success'
			? 'border-success/40 bg-success/10 text-foreground'
			: kind === 'error'
				? 'border-destructive/40 bg-destructive/10 text-destructive'
				: 'border-info/40 bg-info/10 text-foreground',
	);
</script>

{#if message}
	<div
		role={kind === 'error' ? 'alert' : 'status'}
		data-slot="form-notification"
		class={cn('flex items-start gap-2.5 rounded-[var(--radius-control)] border px-3.5 py-2.5 text-sm', tone, className)}
	>
		{#if kind === 'success'}
			<CheckCircle2 class="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
		{:else if kind === 'error'}
			<AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
		{:else}
			<Info class="mt-0.5 h-4 w-4 shrink-0 text-info" aria-hidden="true" />
		{/if}
		<span class="flex-1">{message}</span>
		{#if dismissible && onDismiss}
			<button
				type="button"
				onclick={onDismiss}
				aria-label="Dismiss message"
				class="rounded p-0.5 opacity-70 hover:opacity-100"
			>
				<X class="h-3.5 w-3.5" aria-hidden="true" />
			</button>
		{/if}
	</div>
{/if}
