<!--
  @hiai-gg/hiai-ui — GeoBanner
  Universal, prop-driven region / market / locale suggestion bar.
  Zero hardcoded brands, domains, or cookies.
-->
<script lang="ts">
	import { X } from 'lucide-svelte';
	import Flag from '../flags/Flag.svelte';

	export type GeoBannerVariant = 'accent' | 'subtle' | 'surface';

	interface Props {
		open?: boolean;
		message: string;
		switchLabel: string;
		switchHref?: string;
		stayLabel?: string;
		dismissLabel?: string;
		ariaLabel?: string;
		lang?: string;
		flagCode?: string;
		variant?: GeoBannerVariant;
		storageKey?: string;
		onSwitch?: () => void;
		onStay?: () => void;
		class?: string;
	}

	let {
		open = $bindable(true),
		message,
		switchLabel,
		switchHref,
		stayLabel = 'Stay here',
		dismissLabel = 'Dismiss region banner',
		ariaLabel = 'Region suggestion',
		lang,
		flagCode,
		variant = 'accent',
		storageKey = '',
		onSwitch,
		onStay,
		class: className = '',
	}: Props = $props();

	$effect(() => {
		if (typeof window === 'undefined' || !storageKey) return;
		try {
			if (window.localStorage.getItem(storageKey)) {
				open = false;
			}
		} catch {
			// Ignore storage errors (private browsing / sandboxed iframes)
		}
	});

	function persistChoice(value: 'switched' | 'stay') {
		if (typeof window === 'undefined' || !storageKey) return;
		try {
			window.localStorage.setItem(storageKey, value);
		} catch {
			// Ignore storage errors
		}
	}

	function handleSwitch() {
		persistChoice('switched');
		onSwitch?.();
		if (!switchHref) {
			open = false;
		}
	}

	function handleStay() {
		persistChoice('stay');
		open = false;
		onStay?.();
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.stopPropagation();
			handleStay();
		}
	}

	const containerClass = $derived(
		variant === 'accent'
			? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
			: variant === 'subtle'
				? 'bg-[var(--muted)]/85 text-[var(--foreground)] border-b border-[var(--border)]'
				: 'bg-[var(--card)] text-[var(--card-foreground)] border border-[var(--border)] rounded-[var(--radius-lg,0.75rem)] shadow-sm',
	);

	const switchClass = $derived(
		variant === 'accent'
			? 'bg-[var(--primary-foreground)] text-[var(--primary)] hover:opacity-90'
			: 'bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90',
	);

	const stayClass = $derived(
		variant === 'accent'
			? 'text-[var(--primary-foreground)]/90 underline-offset-4 hover:text-[var(--primary-foreground)] hover:underline'
			: 'text-[var(--muted-foreground)] underline-offset-4 hover:text-[var(--foreground)] hover:underline',
	);

	const closeClass = $derived(
		variant === 'accent'
			? 'text-[var(--primary-foreground)]/85 hover:bg-[var(--primary-foreground)]/15 hover:text-[var(--primary-foreground)]'
			: 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]',
	);
</script>

{#if open}
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<aside
		data-slot="geo-banner"
		data-variant={variant}
		aria-label={ariaLabel}
		{lang}
		onkeydown={handleKeydown}
		class="flex w-full flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 text-sm {containerClass} {className}"
	>
		<div class="flex min-w-0 flex-1 items-center gap-2.5">
			{#if flagCode}
				<Flag code={flagCode} size={18} decorative class="shrink-0" />
			{/if}
			<p class="min-w-0 leading-snug">{message}</p>
		</div>

		<div class="flex flex-wrap items-center gap-2 shrink-0">
			{#if switchHref}
				<a
					href={switchHref}
					onclick={handleSwitch}
					class="inline-flex min-h-9 items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current {switchClass}"
				>
					{switchLabel}
				</a>
			{:else}
				<button
					type="button"
					onclick={handleSwitch}
					class="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current {switchClass}"
				>
					{switchLabel}
				</button>
			{/if}

			{#if stayLabel}
				<button
					type="button"
					onclick={handleStay}
					class="inline-flex min-h-9 cursor-pointer items-center justify-center px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current {stayClass}"
				>
					{stayLabel}
				</button>
			{/if}

			<button
				type="button"
				onclick={handleStay}
				aria-label={dismissLabel}
				class="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current {closeClass}"
			>
				<X class="h-4 w-4" aria-hidden="true" />
			</button>
		</div>
	</aside>
{/if}
