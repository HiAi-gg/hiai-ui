<!--
  @hiai-gg/hiai-ui/chrome — CookieConsentBanner (OSS, zero hardcoded emails/domains)
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	interface Props {
		storageKey?: string;
		title?: string;
		description?: string;
		acceptLabel?: string;
		rejectLabel?: string;
		policyHref?: string;
		policyLabel?: string;
		onDecision?: (choice: 'accepted' | 'rejected') => void;
		class?: string;
	}

	let {
		storageKey = 'hiai-cookie-consent',
		title = 'Cookie preferences',
		description = 'We use essential cookies to keep this site working and optional analytics to improve it.',
		acceptLabel = 'Accept all',
		rejectLabel = 'Essential only',
		policyHref,
		policyLabel = 'Privacy policy',
		onDecision,
		class: className = '',
	}: Props = $props();

	let visible = $state(false);

	$effect(() => {
		if (typeof window === 'undefined') return;
		try {
			visible = !window.localStorage.getItem(storageKey);
		} catch {
			visible = false;
		}
	});

	function decide(choice: 'accepted' | 'rejected') {
		try {
			window.localStorage.setItem(storageKey, choice);
		} catch {
			// ignore storage error
		}
		visible = false;
		onDecision?.(choice);
	}
</script>

{#if visible}
	<div
		role="dialog"
		aria-label={title}
		data-slot="cookie-consent-banner"
		class={cn(
			'fixed inset-x-3 z-[var(--z-floating)] mx-auto max-w-2xl',
			className,
		)}
		style="bottom: calc(0.75rem + var(--bottom-nav-offset, 0px) + env(safe-area-inset-bottom));"
	>
		<div class="hiai-popover-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
			<div class="space-y-1">
				<div class="text-sm font-semibold text-foreground">{title}</div>
				<p class="text-xs text-muted-foreground">
					{description}
					{#if policyHref}
						<a href={policyHref} class="underline hover:text-foreground ml-1">{policyLabel}</a>
					{/if}
				</p>
			</div>
			<div class="flex shrink-0 items-center gap-2">
				<button
					type="button"
					onclick={() => decide('rejected')}
					class="rounded-[var(--radius-control)] border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
				>{rejectLabel}</button>
				<button
					type="button"
					onclick={() => decide('accepted')}
					class="rounded-[var(--radius-control)] bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
				>{acceptLabel}</button>
			</div>
		</div>
	</div>
{/if}
