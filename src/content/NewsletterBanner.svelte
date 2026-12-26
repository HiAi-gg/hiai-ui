<!--
  @hiai-gg/hiai-ui/content — NewsletterBanner
  2-column editorial newsletter signup card with eyebrow dot, optional name + email fields,
  explicit GDPR/LGPD consent checkbox, and inline validation/confirmation feedback.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	interface Props {
		eyebrow?: string;
		title?: string;
		description?: string;
		ctaLabel?: string;
		privacyLabel?: string;
		privacyHref?: string;
		onSubscribe?: (payload: { name?: string; email: string }) => void | Promise<void>;
		class?: string;
	}

	let {
		eyebrow = 'Dispatch & Notes',
		title = 'Biweekly essays on design systems, speed & craft',
		description = 'No spam, no daily noise. Curated releases, UI recipes, and open-source changelogs straight to your inbox.',
		ctaLabel = 'Subscribe',
		privacyLabel = 'Privacy Policy',
		privacyHref,
		onSubscribe,
		class: className = '',
	}: Props = $props();

	let name = $state('');
	let email = $state('');
	let consent = $state(false);
	let busy = $state(false);
	let status = $state<'idle' | 'success' | 'error'>('idle');
	let feedback = $state('');

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!email.trim() || !email.includes('@')) {
			status = 'error';
			feedback = 'Please enter a valid email address.';
			return;
		}
		if (!consent) {
			status = 'error';
			feedback = 'Please confirm consent to receive email updates.';
			return;
		}
		busy = true;
		status = 'idle';
		try {
			await onSubscribe?.({ name: name.trim() || undefined, email: email.trim() });
			status = 'success';
			feedback = `Subscribed ${email.trim()}! Welcome aboard.`;
			name = '';
			email = '';
			consent = false;
		} catch (err) {
			status = 'error';
			feedback = err instanceof Error ? err.message : 'Subscription failed. Please try again.';
		} finally {
			busy = false;
		}
	}
</script>

<section
	data-slot="newsletter-banner"
	class={cn('hiai-surface relative overflow-hidden rounded-[var(--radius-panel)] p-6 sm:p-8 md:p-10', className)}
>
	<div class="grid items-center gap-6 lg:grid-cols-12">
		<div class="space-y-2.5 lg:col-span-6">
			<span class="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
				<span class="h-2 w-2 rounded-full bg-primary" aria-hidden="true"></span>
				{eyebrow}
			</span>
			<h3 class="text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">
				{title}
			</h3>
			<p class="text-sm leading-relaxed text-muted-foreground">{description}</p>
		</div>

		<form onsubmit={handleSubmit} class="space-y-3 lg:col-span-6" novalidate>
			<div class="grid gap-2.5 sm:grid-cols-2">
				<input
					type="text"
					bind:value={name}
					placeholder="First name (optional)"
					aria-label="First name"
					class="h-10 w-full rounded-[var(--radius-control)] border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				/>
				<input
					type="email"
					bind:value={email}
					required
					placeholder="you@example.com"
					aria-label="Email address"
					class="h-10 w-full rounded-[var(--radius-control)] border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				/>
			</div>

			<label class="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
				<input type="checkbox" bind:checked={consent} class="mt-0.5 h-4 w-4 rounded accent-primary" />
				<span>
					I agree to receive editorial emails and can unsubscribe anytime under the
					{#if privacyHref}
						<a href={privacyHref} class="font-semibold text-foreground underline">{privacyLabel}</a>.
					{:else}
						<span class="font-semibold text-foreground underline">{privacyLabel}</span>.
					{/if}
				</span>
			</label>

			<div class="flex flex-wrap items-center gap-3 pt-1">
				<button
					type="submit"
					disabled={busy}
					class="inline-flex h-10 items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
				>
					{busy ? 'Sending...' : ctaLabel}
				</button>
				{#if status === 'success'}
					<p class="text-xs font-semibold text-success">{feedback}</p>
				{:else if status === 'error'}
					<p class="text-xs font-semibold text-destructive">{feedback}</p>
				{/if}
			</div>
		</form>
	</div>
</section>
