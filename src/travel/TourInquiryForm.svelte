<!--
  @hiai-gg/hiai-ui/travel — TourInquiryForm
  Submittable WITH OR WITHOUT calendar dates, accepts phone OR email
  (never demands a fake email), independent marketing consent checkbox,
  separate WhatsApp CTA (distinct from CRM form submission), and clear
  receipt confirmation without promising instant booking availability.
-->
<script lang="ts">
	import { CheckCircle2, MessageCircle, Send } from 'lucide-svelte';
	import DateRangePicker from '../components/DateRangePicker.svelte';
	import { cn } from '../lib/utils.js';

	export interface TourInquirySubmitPayload {
		tourId: string;
		tourTitle: string;
		name: string;
		phone?: string;
		email?: string;
		dateFrom?: string;
		dateTo?: string;
		adults: number;
		children: number;
		channel: 'site' | 'email' | 'phone' | 'whatsapp';
		marketingConsent: boolean;
		notes?: string;
	}

	let {
		tourId,
		tourTitle,
		whatsappHref,
		onSubmit,
		onWhatsappClick,
		class: className = '',
	}: {
		tourId: string;
		tourTitle: string;
		whatsappHref?: string;
		onSubmit?: (payload: TourInquirySubmitPayload) => Promise<{ receiptRef?: string } | void> | void;
		onWhatsappClick?: () => void;
		class?: string;
	} = $props();

	let name = $state('');
	let phone = $state('');
	let email = $state('');
	let dateFrom = $state('');
	let dateTo = $state('');
	let adults = $state(2);
	let children = $state(0);
	let channel = $state<'site' | 'email' | 'phone' | 'whatsapp'>('site');
	let marketingConsent = $state(false);
	let notes = $state('');

	let error = $state('');
	let submitting = $state(false);
	let receiptRef = $state<string | null>(null);

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		error = '';
		const n = name.trim();
		const p = phone.trim();
		const em = email.trim();
		if (!n) {
			error = 'Please enter your name.';
			return;
		}
		if (!p && !em) {
			error = 'Provide either a phone number or an email address.';
			return;
		}
		if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
			error = 'Please enter a valid email address.';
			return;
		}

		submitting = true;
		try {
			const res = await onSubmit?.({
				tourId,
				tourTitle,
				name: n,
				phone: p || undefined,
				email: em || undefined,
				dateFrom: dateFrom || undefined,
				dateTo: dateTo || undefined,
				adults: Math.max(1, Number(adults) || 1),
				children: Math.max(0, Number(children) || 0),
				channel,
				marketingConsent,
				notes: notes.trim() || undefined,
			});
			receiptRef = res?.receiptRef ?? `REQ-${Date.now().toString(36).toUpperCase()}`;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not send request. Please try again.';
		} finally {
			submitting = false;
		}
	}
</script>

<form onsubmit={handleSubmit} class={cn('hiai-surface space-y-3 p-4 text-xs', className)} data-slot="tour-inquiry-form">
	<div>
		<div class="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Tour Inquiry</div>
		<h3 class="text-sm font-bold text-foreground">{tourTitle}</h3>
		<p class="text-[11px] text-muted-foreground">
			Sending an inquiry does not book or hold seats. Our team replies with confirmed availability.
		</p>
	</div>

	{#if receiptRef}
		<div class="space-y-2 rounded-[var(--radius-control)] border border-success/40 bg-success/10 p-3.5 text-xs" role="status" data-slot="tour-inquiry-receipt">
			<div class="flex items-center gap-1.5 font-bold text-success">
				<CheckCircle2 class="h-4 w-4 shrink-0" aria-hidden="true" />
				<span>Inquiry received ({receiptRef})</span>
			</div>
			<p class="text-muted-foreground">We received your request for <strong>{tourTitle}</strong>. Availability is confirmed separately by email or phone.</p>
			<button type="button" onclick={() => (receiptRef = null)} class="font-semibold text-primary underline">Send another inquiry</button>
		</div>
	{:else}
		<div class="grid gap-2.5 sm:grid-cols-2">
			<label class="space-y-1">
				<span class="font-medium text-foreground">Full name *</span>
				<input bind:value={name} required class="h-9 w-full rounded-[var(--radius-control)] border border-input bg-background px-3 text-xs" placeholder="Alex Rivera" />
			</label>
			<label class="space-y-1">
				<span class="font-medium text-foreground">Phone (or email)</span>
				<input bind:value={phone} type="tel" class="h-9 w-full rounded-[var(--radius-control)] border border-input bg-background px-3 text-xs" placeholder="+351 900 000 000" />
			</label>
		</div>

		<div class="grid gap-2.5 sm:grid-cols-2">
			<label class="space-y-1">
				<span class="font-medium text-foreground">Email (optional if phone given)</span>
				<input bind:value={email} type="email" class="h-9 w-full rounded-[var(--radius-control)] border border-input bg-background px-3 text-xs" placeholder="alex@example.com" />
			</label>
			<div class="space-y-1">
				<span class="block font-medium text-foreground">Preferred dates (optional)</span>
				<DateRangePicker bind:start={dateFrom} bind:end={dateTo} placeholder="Flexible dates" />
			</div>
		</div>

		<div class="grid grid-cols-3 gap-2">
			<label class="space-y-1">
				<span class="font-medium text-foreground">Adults</span>
				<input bind:value={adults} type="number" min="1" max="40" class="h-9 w-full rounded-[var(--radius-control)] border border-input bg-background px-2.5 text-xs" />
			</label>
			<label class="space-y-1">
				<span class="font-medium text-foreground">Children</span>
				<input bind:value={children} type="number" min="0" max="40" class="h-9 w-full rounded-[var(--radius-control)] border border-input bg-background px-2.5 text-xs" />
			</label>
			<div class="space-y-1">
				<span class="block font-medium text-foreground">Reply via</span>
				<div class="flex h-9 items-center gap-1 rounded-[var(--radius-control)] border border-input bg-background p-0.5 text-[10px]">
					{#each ['site', 'email', 'phone'] as ch (ch)}
						<button
							type="button"
							aria-pressed={channel === ch}
							onclick={() => (channel = ch as 'site' | 'email' | 'phone')}
							class={cn('h-full flex-1 rounded-[calc(var(--radius-control)-2px)] capitalize font-medium', channel === ch ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}
						>{ch}</button>
					{/each}
				</div>
			</div>
		</div>

		<label class="block space-y-1">
			<span class="font-medium text-foreground">Notes</span>
			<textarea bind:value={notes} rows={2} class="w-full rounded-[var(--radius-control)] border border-input bg-background px-3 py-1.5 text-xs" placeholder="Pace, dietary needs, accessibility…"></textarea>
		</label>

		<label class="flex items-start gap-2 cursor-pointer text-[11px] text-muted-foreground">
			<input bind:checked={marketingConsent} type="checkbox" class="mt-0.5 accent-primary" />
			<span>Send me occasional seasonal tour updates (optional, separate from this inquiry).</span>
		</label>

		{#if error}
			<div role="alert" class="rounded-[var(--radius-control)] border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</div>
		{/if}

		<div class="flex flex-wrap items-center gap-2 pt-1">
			<button
				type="submit"
				disabled={submitting}
				class="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] bg-primary px-4 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
			>
				<Send class="h-3.5 w-3.5" aria-hidden="true" />
				<span>{submitting ? 'Sending…' : 'Send inquiry'}</span>
			</button>
			{#if whatsappHref}
				<a
					href={whatsappHref}
					target="_blank"
					rel="noopener noreferrer"
					onclick={() => onWhatsappClick?.()}
					class="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3.5 font-semibold text-foreground hover:border-success hover:text-success"
				>
					<MessageCircle class="h-3.5 w-3.5" aria-hidden="true" />
					<span>Ask on WhatsApp</span>
				</a>
			{/if}
		</div>
	{/if}
</form>
