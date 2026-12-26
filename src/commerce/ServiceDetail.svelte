<!--
  @hiai-gg/hiai-ui/commerce — ServiceDetail
  Full service / agency / consulting package view with interactive tier switcher,
  optional add-ons calculating live total price, delivery process timeline,
  embedded FAQ accordion, and inline `page` or portaled `modal` presentation.
-->
<script lang="ts">
	import { Check, Clock, Globe, ShieldCheck, Star, X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { portal } from '../lib/portal.js';
	import { focusTrap } from '../lib/interactions/keyboard.js';
	import FaqAccordion, { type FaqItem } from '../content/FaqAccordion.svelte';

	export interface ServiceTier {
		id: string;
		name: string;
		priceCents: number;
		billingLabel?: string;
		summary: string;
		deliverables: ReadonlyArray<string>;
		recommended?: boolean;
	}

	export interface ServiceAddon {
		id: string;
		label: string;
		description?: string;
		priceCents: number;
	}

	export interface ServiceProcessStep {
		step: string;
		title: string;
		duration?: string;
		description: string;
	}

	export interface ServiceBookingSelection {
		tierId: string;
		addonIds: string[];
		totalCents: number;
	}

	interface Props {
		presentation?: 'page' | 'modal';
		open?: boolean;
		onClose?: () => void;
		title: string;
		tagline?: string;
		category?: string;
		badge?: string;
		rating?: number;
		reviewCount?: number;
		deliveryMode?: string;
		sla?: string;
		duration?: string;
		tiers: ReadonlyArray<ServiceTier>;
		addons?: ReadonlyArray<ServiceAddon>;
		processSteps?: ReadonlyArray<ServiceProcessStep>;
		faq?: ReadonlyArray<FaqItem>;
		currency?: string;
		ctaLabel?: string;
		onBook?: (selection: ServiceBookingSelection) => void;
		class?: string;
	}

	let {
		presentation = 'page',
		open = $bindable(false),
		onClose,
		title,
		tagline,
		category,
		badge,
		rating,
		reviewCount,
		deliveryMode = 'Remote / Async',
		sla = '24h response SLA',
		duration = '1–2 weeks',
		tiers,
		addons = [],
		processSteps = [],
		faq = [],
		currency = '$',
		ctaLabel = 'Request Booking',
		onBook,
		class: className = '',
	}: Props = $props();

	let selectedTierId = $state('');
	let selectedAddonIds = $state<string[]>([]);

	$effect(() => {
		if (!selectedTierId && tiers.length > 0) {
			const rec = tiers.find((t) => t.recommended) ?? tiers[0];
			selectedTierId = rec.id;
		}
	});

	const activeTier = $derived(tiers.find((t) => t.id === selectedTierId) ?? tiers[0]);
	const addonsTotalCents = $derived(
		addons
			.filter((a) => selectedAddonIds.includes(a.id))
			.reduce((sum, a) => sum + a.priceCents, 0),
	);
	const totalCents = $derived((activeTier?.priceCents ?? 0) + addonsTotalCents);

	function fmtMoney(cents: number): string {
		const whole = cents % 100 === 0;
		return `${currency}${(cents / 100).toLocaleString('en-US', {
			minimumFractionDigits: whole ? 0 : 2,
			maximumFractionDigits: 2,
		})}`;
	}

	function toggleAddon(id: string) {
		if (selectedAddonIds.includes(id)) {
			selectedAddonIds = selectedAddonIds.filter((x) => x !== id);
		} else {
			selectedAddonIds = [...selectedAddonIds, id];
		}
	}

	function close() {
		open = false;
		onClose?.();
	}

	function handleBook() {
		if (!activeTier) return;
		onBook?.({
			tierId: activeTier.id,
			addonIds: [...selectedAddonIds],
			totalCents,
		});
	}

	$effect(() => {
		if (presentation !== 'modal' || !open || typeof window === 'undefined') return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				close();
			}
		};
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		window.addEventListener('keydown', onKey);
		return () => {
			document.body.style.overflow = prev;
			window.removeEventListener('keydown', onKey);
		};
	});
</script>

{#snippet serviceBody()}
	<div class="space-y-6">
		<!-- Header -->
		<div class="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
			<div class="max-w-2xl space-y-2">
				<div class="flex flex-wrap items-center gap-2">
					{#if category}
						<span class="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
							{category}
						</span>
					{/if}
					{#if badge}
						<span class="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
							{badge}
						</span>
					{/if}
					{#if rating !== undefined}
						<span class="inline-flex items-center gap-1 text-xs font-semibold text-foreground tabular-nums">
							<Star class="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
							{rating.toFixed(1)}
							{#if reviewCount !== undefined}
								<span class="font-normal text-muted-foreground">({reviewCount})</span>
							{/if}
						</span>
					{/if}
				</div>
				<h2 class="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{title}</h2>
				{#if tagline}
					<p class="text-sm text-muted-foreground">{tagline}</p>
				{/if}
			</div>

			<div class="flex flex-wrap gap-2 text-xs text-muted-foreground">
				<span class="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1.5">
					<Clock class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
					{duration}
				</span>
				<span class="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1.5">
					<Globe class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
					{deliveryMode}
				</span>
				<span class="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1.5">
					<ShieldCheck class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
					{sla}
				</span>
			</div>
		</div>

		<!-- Tiers & Live Booking Summary -->
		<div class="grid gap-5 lg:grid-cols-12">
			<div class="space-y-4 lg:col-span-8">
				<div class="text-xs font-bold uppercase tracking-wider text-muted-foreground">1. Select Package Tier</div>
				<div class="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Service tier">
					{#each tiers as tier (tier.id)}
						{@const active = tier.id === activeTier?.id}
						<button
							type="button"
							role="radio"
							aria-checked={active}
							data-slot={`service-tier-${tier.id}`}
							onclick={() => (selectedTierId = tier.id)}
							class={cn(
								'flex flex-col gap-2.5 rounded-[var(--radius-card)] border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
								active
									? 'border-primary bg-accent/50 shadow-sm ring-2 ring-primary/30'
									: 'border-border bg-card hover:border-primary/50',
							)}
							style="touch-action: manipulation;"
						>
							<div class="flex items-center justify-between gap-2">
								<span class="text-sm font-bold text-foreground">{tier.name}</span>
								{#if tier.recommended}
									<span class="rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold uppercase text-primary-foreground">Best</span>
								{/if}
							</div>
							<div class="flex items-baseline gap-1">
								<span class="text-xl font-extrabold tabular-nums text-foreground">{fmtMoney(tier.priceCents)}</span>
								{#if tier.billingLabel}
									<span class="text-[11px] text-muted-foreground">{tier.billingLabel}</span>
								{/if}
							</div>
							<p class="text-[11px] leading-relaxed text-muted-foreground">{tier.summary}</p>
							<ul class="mt-auto space-y-1 pt-1 text-[11px] text-foreground">
								{#each tier.deliverables as d (d)}
									<li class="flex items-start gap-1.5">
										<Check class="mt-0.5 h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
										<span>{d}</span>
									</li>
								{/each}
							</ul>
						</button>
					{/each}
				</div>

				{#if addons.length > 0}
					<div class="space-y-2.5 pt-2">
						<div class="text-xs font-bold uppercase tracking-wider text-muted-foreground">2. Optional Add-ons</div>
						<div class="grid gap-2 sm:grid-cols-2">
							{#each addons as addon (addon.id)}
								{@const checked = selectedAddonIds.includes(addon.id)}
								<button
									type="button"
									role="checkbox"
									aria-checked={checked}
									data-slot={`service-addon-${addon.id}`}
									onclick={() => toggleAddon(addon.id)}
									class={cn(
										'flex items-start justify-between gap-3 rounded-[var(--radius-control)] border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
										checked
											? 'border-primary bg-accent/50 ring-1 ring-primary/30'
											: 'border-border bg-card hover:border-primary/40',
									)}
									style="touch-action: manipulation;"
								>
									<div class="flex items-start gap-2.5">
										<span
											class={cn(
												'mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border',
												checked ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-background',
											)}
											aria-hidden="true"
										>
											{#if checked}
												<Check class="h-3 w-3" />
											{/if}
										</span>
										<div>
											<div class="text-xs font-semibold text-foreground">{addon.label}</div>
											{#if addon.description}
												<div class="text-[11px] text-muted-foreground">{addon.description}</div>
											{/if}
										</div>
									</div>
									<span class="shrink-0 font-mono text-xs font-bold tabular-nums text-foreground">
										+{fmtMoney(addon.priceCents)}
									</span>
								</button>
							{/each}
						</div>
					</div>
				{/if}
			</div>

			<!-- Sticky summary box -->
			<aside class="lg:col-span-4">
				<div class="sticky top-20 space-y-4 rounded-[var(--radius-card)] border border-border bg-muted/40 p-5">
					<div class="text-xs font-bold uppercase tracking-wider text-muted-foreground">Order Summary</div>
					{#if activeTier}
						<div class="flex items-center justify-between text-sm">
							<span class="font-semibold text-foreground">{activeTier.name}</span>
							<span class="font-mono font-bold tabular-nums text-foreground">{fmtMoney(activeTier.priceCents)}</span>
						</div>
					{/if}
					{#if selectedAddonIds.length > 0}
						<div class="space-y-1.5 border-t border-border pt-2.5">
							{#each addons.filter((a) => selectedAddonIds.includes(a.id)) as a (a.id)}
								<div class="flex items-center justify-between text-xs text-muted-foreground">
									<span>{a.label}</span>
									<span class="font-mono tabular-nums">+{fmtMoney(a.priceCents)}</span>
								</div>
							{/each}
						</div>
					{/if}
					<div class="flex items-baseline justify-between border-t border-border pt-3">
						<span class="text-sm font-bold text-foreground">Estimated Total</span>
						<span class="text-2xl font-extrabold tabular-nums text-foreground" data-slot="service-detail-total">
							{fmtMoney(totalCents)}
						</span>
					</div>
					<button
						type="button"
						onclick={handleBook}
						data-slot="service-detail-book"
						class="min-h-[42px] w-full rounded-[var(--radius-control)] bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
						style="touch-action: manipulation;"
					>{ctaLabel}</button>
					<p class="text-center text-[11px] text-muted-foreground">No upfront charge until scope is confirmed.</p>
				</div>
			</aside>
		</div>

		{#if processSteps.length > 0}
			<div class="space-y-3 border-t border-border pt-5">
				<div class="text-xs font-bold uppercase tracking-wider text-muted-foreground">Delivery Process</div>
				<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					{#each processSteps as st (st.step)}
						<div class="space-y-1.5 rounded-[var(--radius-card)] border border-border bg-card p-4">
							<div class="flex items-center justify-between gap-2">
								<span class="font-mono text-xs font-extrabold text-primary">{st.step}</span>
								{#if st.duration}
									<span class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">{st.duration}</span>
								{/if}
							</div>
							<div class="text-sm font-bold text-foreground">{st.title}</div>
							<p class="text-xs text-muted-foreground">{st.description}</p>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		{#if faq.length > 0}
			<div class="space-y-3 border-t border-border pt-5">
				<div class="text-xs font-bold uppercase tracking-wider text-muted-foreground">Frequently Asked Questions</div>
				<FaqAccordion items={faq} />
			</div>
		{/if}
	</div>
{/snippet}

{#if presentation === 'modal'}
	{#if open}
		<div
			use:portal
			role="dialog"
			aria-modal="true"
			aria-label={title}
			data-slot="service-detail-modal"
			class="fixed inset-0 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
			style="z-index: var(--z-modal, 90);"
		>
			<button type="button" class="fixed inset-0 cursor-default" aria-label="Close service detail" onclick={close}></button>
			<div
				use:focusTrap={{ enabled: true, restoreFocus: true }}
				class={cn(
					'hiai-popover-surface relative z-10 flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[var(--radius-panel)]',
					className,
				)}
			>
				<div class="flex items-center justify-between border-b border-border px-5 py-3">
					<span class="text-xs font-bold uppercase tracking-wider text-muted-foreground">Service Package</span>
					<button
						type="button"
						onclick={close}
						aria-label="Close"
						class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
					>
						<X class="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
				<div class="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
					{@render serviceBody()}
				</div>
			</div>
		</div>
	{/if}
{:else}
	<article
		data-slot="service-detail"
		class={cn('hiai-surface p-5 sm:p-7', className)}
	>
		{@render serviceBody()}
	</article>
{/if}
