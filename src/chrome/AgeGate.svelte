<!--
  @hiai-gg/hiai-ui/chrome — AgeGate
  Portaled age / access confirmation modal with localStorage persistence and optional preview close.
-->
<script lang="ts">
	import { ShieldAlert, X } from 'lucide-svelte';
	import { portal } from '../lib/portal.js';
	import { cn } from '../lib/utils.js';

	interface Props {
		open?: boolean;
		minAge?: number;
		title?: string;
		description?: string;
		confirmLabel?: string;
		leaveLabel?: string;
		storageKey?: string;
		allowClose?: boolean;
		onConfirm?: () => void;
		onLeave?: () => void;
		class?: string;
	}

	let {
		open = $bindable(false),
		minAge = 18,
		title,
		description = 'Please confirm that you meet the minimum age requirement to view this content.',
		confirmLabel,
		leaveLabel = 'Leave',
		storageKey = 'hiai-age-verified',
		allowClose = true,
		onConfirm,
		onLeave,
		class: className = '',
	}: Props = $props();

	let remember = $state(true);

	function confirm() {
		if (remember && typeof window !== 'undefined') {
			try {
				window.localStorage.setItem(storageKey, '1');
			} catch {
				// ignore storage restrictions
			}
		}
		open = false;
		onConfirm?.();
	}

	function leave() {
		open = false;
		onLeave?.();
	}
</script>

{#if open}
	<div
		use:portal
		role="dialog"
		aria-modal="true"
		aria-label={title ?? `Confirm you are ${minAge}+`}
		data-slot="age-gate"
		class="fixed inset-0 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
		style="z-index: var(--z-modal, 90);"
	>
		<div class={cn('hiai-popover-surface relative w-full max-w-md space-y-4 rounded-[var(--radius-panel)] p-6 text-center', className)}>
			{#if allowClose}
				<button
					type="button"
					onclick={() => (open = false)}
					aria-label="Close verification dialog"
					class="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
				>
					<X class="h-4 w-4" aria-hidden="true" />
				</button>
			{/if}

			<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary">
				<ShieldAlert class="h-6 w-6" aria-hidden="true" />
			</div>

			<div class="space-y-1.5">
				<h2 class="text-xl font-extrabold text-foreground">{title ?? `Are you ${minAge} or older?`}</h2>
				<p class="text-xs leading-relaxed text-muted-foreground">{description}</p>
			</div>

			<label class="inline-flex cursor-pointer items-center justify-center gap-2 text-xs text-muted-foreground">
				<input type="checkbox" bind:checked={remember} class="h-4 w-4 rounded accent-primary" />
				<span>Remember my choice on this device</span>
			</label>

			<div class="grid grid-cols-2 gap-2.5 pt-1">
				<button
					type="button"
					onclick={leave}
					class="inline-flex h-10 items-center justify-center rounded-[var(--radius-control)] border border-border bg-card text-sm font-semibold text-foreground hover:bg-muted"
				>{leaveLabel}</button>
				<button
					type="button"
					onclick={confirm}
					class="inline-flex h-10 items-center justify-center rounded-[var(--radius-control)] bg-primary text-sm font-bold text-primary-foreground hover:opacity-90"
				>{confirmLabel ?? `I am ${minAge}+`}</button>
			</div>
		</div>
	</div>
{/if}
