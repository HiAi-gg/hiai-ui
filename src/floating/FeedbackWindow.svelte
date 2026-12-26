<!--
  @hiai-gg/hiai-ui/floating — FeedbackWindow
  Polished contact & feedback window with 3 live presentation modes:
    - `popover`: anchored popup expanding right above FloatingContacts
    - `modal`: fully floating centered dialog with blurred backdrop
    - `fullscreen`: spacious 2-column full-screen workspace (direct channels + form)
-->
<script lang="ts">
	import {
		X,
		Send,
		Loader2,
		CheckCircle2,
		Mail,
		Phone,
		Globe,
		MessageCircle,
		PanelBottomOpen,
		Square,
		Maximize2,
		Clock,
		Sparkles,
	} from 'lucide-svelte';
	import { onDestroy } from 'svelte';
	import { portal } from '../lib/portal.js';
	import { cn } from '../lib/utils.js';
	import {
		Emoji,
		getEmojiSet,
		hasEmojiSet,
		subscribeEmojiRegistry,
		isBuiltInEmojiPack,
		loadEmojiPack,
	} from '../emoji/index.js';
	import { getThemeContext } from '../theme/theme.svelte.js';
	import { Field, FieldError } from '../components/ui/field/index.js';
	import { Input } from '../components/ui/input/index.js';
	import { Textarea } from '../components/ui/textarea/index.js';
	import { Button } from '../components/ui/button/index.js';
	import type { FeedbackCategory, FeedbackPayload, WindowPresentationMode } from './types.js';

	interface Props {
		open?: boolean;
		mode?: WindowPresentationMode;
		position?: 'bottom-left' | 'bottom-right';
		variant?: 'default' | 'compact' | 'glass';
		title?: string;
		subtitle?: string;
		responseSla?: string;
		channels?: Partial<Record<'email' | 'telegram' | 'whatsapp' | 'website' | 'phone', string>>;
		categories?: ReadonlyArray<FeedbackCategory>;
		showRating?: boolean;
		/** Optional emoji set id for rating faces (defaults to active ThemeProvider set, normalized to 'sensa' if incomplete). */
		emojiSet?: string;
		onSubmit?: (payload: FeedbackPayload) => void | Promise<void>;
		class?: string;
	}

	const DEFAULT_CATEGORIES: ReadonlyArray<FeedbackCategory> = [
		{ id: 'general', label: 'General' },
		{ id: 'bug', label: 'Bug report' },
		{ id: 'feature', label: 'Feature idea' },
		{ id: 'partnership', label: 'Partnership' },
	];

	const RATINGS = [
		{ value: 1, emojiId: 'angry', label: 'Very unhappy' },
		{ value: 2, emojiId: 'sad', label: 'Unhappy' },
		{ value: 3, emojiId: 'thinking', label: 'Neutral' },
		{ value: 4, emojiId: 'smile', label: 'Happy' },
		{ value: 5, emojiId: 'star_struck', label: 'Love it' },
	] as const;

	const FALLBACK_RATING_SET = 'sensa';

	let {
		open = $bindable(false),
		mode = $bindable<WindowPresentationMode>('popover'),
		position = 'bottom-left',
		variant = 'default',
		title = 'Contact & Feedback',
		subtitle = 'Send a message, report an issue, or share an idea.',
		responseSla = 'Typically replies in ~2 hours',
		channels = {},
		categories = DEFAULT_CATEGORIES,
		showRating = true,
		emojiSet,
		onSubmit,
		class: className = '',
	}: Props = $props();

	const themeCtx = getThemeContext();
	let emojiRegistryTick = $state(0);
	const unsubEmoji = subscribeEmojiRegistry(() => {
		emojiRegistryTick += 1;
	});
	onDestroy(unsubEmoji);

	const candidateEmojiSet = $derived(emojiSet ?? themeCtx?.emojiSet ?? FALLBACK_RATING_SET);

	$effect(() => {
		if (!showRating || typeof window === 'undefined') return;
		const id = candidateEmojiSet;
		if (id !== 'native' && isBuiltInEmojiPack(id) && !hasEmojiSet(id)) {
			void loadEmojiPack(id);
		}
		if (!hasEmojiSet(FALLBACK_RATING_SET)) {
			void loadEmojiPack(FALLBACK_RATING_SET);
		}
	});

	function isCompleteRatingSet(id: string): boolean {
		if (!id || id === 'native' || !hasEmojiSet(id)) return false;
		const adapter = getEmojiSet(id);
		return RATINGS.every((r) => adapter.resolve(r.emojiId).type !== 'unicode');
	}

	const resolvedRatingSet = $derived.by(() => {
		void emojiRegistryTick;
		if (candidateEmojiSet === 'native') return 'native';
		if (isCompleteRatingSet(candidateEmojiSet)) return candidateEmojiSet;
		if (isCompleteRatingSet(FALLBACK_RATING_SET)) return FALLBACK_RATING_SET;
		return null;
	});

	let name = $state('');
	let email = $state('');
	let category = $state('general');
	let rating = $state<number | null>(4);
	let message = $state('');
	let errors = $state<{ name?: string; email?: string; message?: string }>({});
	let submitting = $state(false);
	let submitted = $state(false);
	let submitError = $state<string | null>(null);
	let panelEl = $state<HTMLDivElement | null>(null);

	function close() {
		open = false;
	}

	function resetForm() {
		name = '';
		email = '';
		category = categories[0]?.id ?? 'general';
		rating = 4;
		message = '';
		errors = {};
		submitError = null;
		submitted = false;
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		const nextErrors: { name?: string; email?: string; message?: string } = {};
		if (!name.trim()) nextErrors.name = 'Enter your name.';
		if (!email.trim() || !email.includes('@')) nextErrors.email = 'Enter a valid email.';
		if (message.trim().length < 5) nextErrors.message = 'Please add at least a few words.';
		errors = nextErrors;
		if (Object.keys(nextErrors).length > 0) return;

		submitting = true;
		submitError = null;
		try {
			await onSubmit?.({
				name: name.trim(),
				email: email.trim(),
				category,
				rating: showRating ? rating : null,
				message: message.trim(),
			});
			submitted = true;
		} catch (err) {
			submitError = err instanceof Error ? err.message : 'Failed to send message.';
		} finally {
			submitting = false;
		}
	}

	$effect(() => {
		if (!open || typeof window === 'undefined') return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				close();
			}
		};
		const onPointerDown = (e: PointerEvent) => {
			if (mode !== 'popover') return;
			const target = e.target;
			if (!(target instanceof Node)) return;
			if (panelEl?.contains(target)) return;
			if ((target as Element).closest?.('[data-slot="floating-contacts"]')) return;
			close();
		};
		window.addEventListener('keydown', onKey);
		document.addEventListener('pointerdown', onPointerDown, true);
		return () => {
			window.removeEventListener('keydown', onKey);
			document.removeEventListener('pointerdown', onPointerDown, true);
		};
	});

	const channelEntries = $derived.by(() => {
		const list: Array<{ label: string; value: string; href: string; Icon: any }> = [];
		if (channels.email) list.push({ label: 'Email', value: channels.email, href: channels.email.startsWith('mailto:') ? channels.email : `mailto:${channels.email}`, Icon: Mail });
		if (channels.telegram) list.push({ label: 'Telegram', value: channels.telegram, href: channels.telegram, Icon: Send });
		if (channels.whatsapp) list.push({ label: 'WhatsApp', value: channels.whatsapp, href: channels.whatsapp, Icon: MessageCircle });
		if (channels.phone) list.push({ label: 'Phone', value: channels.phone, href: channels.phone.startsWith('tel:') ? channels.phone : `tel:${channels.phone}`, Icon: Phone });
		if (channels.website) list.push({ label: 'Website', value: channels.website, href: channels.website, Icon: Globe });
		return list;
	});

	const surfaceClass = $derived(
		variant === 'glass'
			? 'border border-white/35 bg-popover/50 backdrop-blur-2xl backdrop-saturate-150 shadow-2xl'
			: 'hiai-popover-surface',
	);
</script>

{#snippet modeSwitcher()}
	<div class="inline-flex items-center gap-0.5 rounded-[var(--radius-control)] border border-border bg-muted/60 p-0.5" role="group" aria-label="Window presentation mode">
		{#each [
			{ id: 'popover', label: 'Popup from contacts', Icon: PanelBottomOpen },
			{ id: 'modal', label: 'Floating modal', Icon: Square },
			{ id: 'fullscreen', label: 'Full screen', Icon: Maximize2 },
		] as opt (opt.id)}
			{@const ModeIcon = opt.Icon}
			<button
				type="button"
				title={opt.label}
				aria-label={opt.label}
				aria-pressed={mode === opt.id}
				onclick={() => (mode = opt.id as WindowPresentationMode)}
				class={cn(
					'inline-flex h-6 w-6 items-center justify-center rounded-[calc(var(--radius-control)-2px)] transition-colors',
					mode === opt.id
						? 'bg-primary text-primary-foreground'
						: 'text-muted-foreground hover:text-foreground',
				)}
			>
				<ModeIcon class="h-3.5 w-3.5" aria-hidden="true" />
			</button>
		{/each}
	</div>
{/snippet}

{#snippet feedbackForm()}
	{#if submitted}
		<div class="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center" data-slot="feedback-success">
			<div class="flex h-12 w-12 items-center justify-center rounded-full bg-success/15 text-success">
				<CheckCircle2 class="h-6 w-6" aria-hidden="true" />
			</div>
			<h3 class="text-base font-bold text-foreground">Message received!</h3>
			<p class="max-w-xs text-xs text-muted-foreground">
				Thanks{name ? `, ${name}` : ''}. We logged your <strong>{categories.find((c) => c.id === category)?.label ?? category}</strong> request and will reply to <strong>{email}</strong>.
			</p>
			<div class="flex gap-2 pt-2">
				<Button size="sm" variant="outline" onclick={resetForm}>Send another</Button>
				<Button size="sm" onclick={close}>Done</Button>
			</div>
		</div>
	{:else}
		<form class={cn('flex flex-col', variant === 'compact' ? 'gap-2.5' : 'gap-3.5')} onsubmit={handleSubmit} novalidate>
			{#if submitError}
				<div role="alert" class="rounded-[var(--radius-control)] border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
					{submitError}
				</div>
			{/if}

			<!-- Category pills -->
			<div class="flex flex-wrap gap-1.5" role="group" aria-label="Feedback category">
				{#each categories as cat (cat.id)}
					<button
						type="button"
						aria-pressed={category === cat.id}
						onclick={() => (category = cat.id)}
						class={cn(
							'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
							category === cat.id
								? 'border-primary bg-primary text-primary-foreground'
								: 'border-border bg-card text-foreground hover:bg-muted',
						)}
					>{cat.label}</button>
				{/each}
			</div>

			<div class={cn('grid gap-2.5', mode === 'popover' ? 'grid-cols-1' : 'sm:grid-cols-2')}>
				<Field label="Name" forId="fb-name" required={true}>
					<Input id="fb-name" bind:value={name} placeholder="Your name" class={variant === 'compact' ? 'h-8 text-xs' : ''} />
					<FieldError message={errors.name} />
				</Field>
				<Field label="Email" forId="fb-email" required={true}>
					<Input id="fb-email" type="email" bind:value={email} placeholder="you@example.com" class={variant === 'compact' ? 'h-8 text-xs' : ''} />
					<FieldError message={errors.email} />
				</Field>
			</div>

			{#if showRating}
				<div class="space-y-1.5" data-slot="feedback-ratings" data-emoji-set={resolvedRatingSet ?? 'loading'}>
					<span class="text-xs font-medium text-foreground">How is your experience?</span>
					<div class="flex gap-1.5">
						{#each RATINGS as r (r.value)}
							<button
								type="button"
								title={r.label}
								aria-label={r.label}
								aria-pressed={rating === r.value}
								onclick={() => (rating = r.value)}
								class={cn(
									'flex h-10 flex-1 items-center justify-center rounded-[var(--radius-control)] border transition-all',
									rating === r.value
										? 'border-primary bg-accent scale-[1.04]'
										: 'border-border bg-card hover:bg-muted',
								)}
							>
								{#if resolvedRatingSet}
									<Emoji name={r.emojiId} set={resolvedRatingSet} size={22} />
								{:else}
									<span class="h-5 w-5 animate-pulse rounded-full bg-muted-foreground/20" aria-hidden="true"></span>
								{/if}
							</button>
						{/each}
					</div>
				</div>
			{/if}

			<Field label="Message" forId="fb-message" required={true}>
				<Textarea
					id="fb-message"
					bind:value={message}
					rows={mode === 'fullscreen' ? 7 : variant === 'compact' ? 3 : 4}
					placeholder="Tell us what happened or what you'd like to build..."
				/>
				<FieldError message={errors.message} />
			</Field>

			<div class="flex items-center justify-between gap-2 pt-1">
				<span class="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
					<Clock class="h-3 w-3" aria-hidden="true" />
					{responseSla}
				</span>
				<Button type="submit" disabled={submitting} size={variant === 'compact' ? 'sm' : 'default'}>
					{#if submitting}
						<Loader2 class="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
					{:else}
						<Send class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
					{/if}
					Send message
				</Button>
			</div>
		</form>
	{/if}
{/snippet}

{#if open}
	{#if mode === 'popover'}
		<div
			bind:this={panelEl}
			use:portal
			role="dialog"
			aria-label={title}
			data-slot="feedback-window"
			data-mode="popover"
			data-variant={variant}
			class={cn(
				'fixed flex w-[min(400px,calc(100vw-2rem))] max-h-[min(620px,calc(100dvh-7.5rem))] flex-col overflow-hidden rounded-[var(--radius-panel)] text-popover-foreground',
				position === 'bottom-right' ? 'right-4' : 'left-4',
				surfaceClass,
				className,
			)}
			style="z-index: var(--z-popover, 80); bottom: calc(5rem + var(--bottom-nav-offset, 0px) + var(--compare-tray-offset, 0px) + var(--cookie-banner-offset, 0px) + env(safe-area-inset-bottom));"
		>
			<div class="flex items-start justify-between gap-2 border-b border-[var(--surface-border)] bg-[var(--surface-bg)] px-4 py-3">
				<div class="min-w-0">
					<h2 class="truncate text-sm font-bold text-foreground">{title}</h2>
					<p class="truncate text-[11px] text-muted-foreground">{subtitle}</p>
				</div>
				<div class="flex shrink-0 items-center gap-1.5">
					{@render modeSwitcher()}
					<button
						type="button"
						onclick={close}
						aria-label="Close feedback window"
						class="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-muted hover:text-foreground"
					>
						<X class="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
			</div>
			<div class={cn('overflow-y-auto', variant === 'compact' ? 'p-3.5' : 'p-4')}>
				{@render feedbackForm()}
			</div>
		</div>
	{:else if mode === 'modal'}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<div
			use:portal
			class="fixed inset-0 flex items-center justify-center p-4"
			style="z-index: var(--z-modal, 90);"
			onclick={(e) => { if (panelEl && !panelEl.contains(e.target as Node)) close(); }}
		>
			<div class="fixed inset-0 bg-black/55 backdrop-blur-xs" aria-hidden="true"></div>
			<div
				bind:this={panelEl}
				role="dialog"
				aria-modal="true"
				aria-label={title}
				data-slot="feedback-window"
				data-mode="modal"
				data-variant={variant}
				class={cn(
					'relative z-10 flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-[var(--radius-panel)] text-popover-foreground',
					surfaceClass,
					className,
				)}
			>
				<div class="flex items-start justify-between gap-3 border-b border-[var(--surface-border)] bg-[var(--surface-bg)] px-5 py-4">
					<div>
						<h2 class="text-base font-bold text-foreground">{title}</h2>
						<p class="text-xs text-muted-foreground">{subtitle}</p>
					</div>
					<div class="flex shrink-0 items-center gap-2">
						{@render modeSwitcher()}
						<button
							type="button"
							onclick={close}
							aria-label="Close feedback window"
							class="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-muted hover:text-foreground"
						>
							<X class="h-4 w-4" aria-hidden="true" />
						</button>
					</div>
				</div>
				<div class="overflow-y-auto p-5">
					{@render feedbackForm()}
				</div>
			</div>
		</div>
	{:else}
		<div
			bind:this={panelEl}
			use:portal
			role="dialog"
			aria-modal="true"
			aria-label={title}
			data-slot="feedback-window"
			data-mode="fullscreen"
			data-variant={variant}
			class={cn(
				'fixed inset-0 flex h-dvh w-screen flex-col overflow-hidden bg-background text-foreground',
				className,
			)}
			style="z-index: var(--z-modal, 90);"
		>
			<header class="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6">
				<div class="flex items-center gap-2.5">
					<div class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-primary text-primary-foreground">
						<MessageCircle class="h-4 w-4" aria-hidden="true" />
					</div>
					<div>
						<h2 class="text-sm font-bold leading-tight text-foreground">{title}</h2>
						<p class="hidden text-[11px] text-muted-foreground sm:block">{responseSla}</p>
					</div>
				</div>
				<div class="flex items-center gap-2">
					{@render modeSwitcher()}
					<button
						type="button"
						onclick={close}
						aria-label="Close feedback window"
						class="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-muted hover:text-foreground"
					>
						<X class="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
			</header>

			<div class="grid flex-1 overflow-y-auto lg:grid-cols-[340px_1fr]">
				<aside class="space-y-5 border-b border-border bg-muted/30 p-6 lg:border-b-0 lg:border-r">
					<div class="space-y-2">
						<span class="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground">
							<Sparkles class="h-3 w-3" aria-hidden="true" />
							Direct Support
						</span>
						<h3 class="text-lg font-bold text-foreground">Let's talk</h3>
						<p class="text-xs leading-relaxed text-muted-foreground">{subtitle}</p>
					</div>

					{#if channelEntries.length > 0}
						<div class="space-y-2">
							<div class="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Channels</div>
							{#each channelEntries as ch (ch.label)}
								{@const ChIcon = ch.Icon}
								<a
									href={ch.href}
									target={ch.href.startsWith('http') ? '_blank' : undefined}
									rel={ch.href.startsWith('http') ? 'noopener noreferrer' : undefined}
									class="flex items-center gap-3 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2.5 text-xs transition-colors hover:border-primary hover:bg-accent"
								>
									<ChIcon class="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
									<div class="min-w-0">
										<div class="font-semibold text-foreground">{ch.label}</div>
										<div class="truncate text-muted-foreground">{ch.value}</div>
									</div>
								</a>
							{/each}
						</div>
					{/if}

					<div class="rounded-[var(--radius-control)] border border-border bg-card p-3.5 text-xs text-muted-foreground">
						<div class="font-semibold text-foreground">Response SLA</div>
						<p class="mt-1">{responseSla}. Bug reports and security notes receive priority triage.</p>
					</div>
				</aside>

				<div class="mx-auto w-full max-w-2xl p-6 sm:p-10">
					{@render feedbackForm()}
				</div>
			</div>
		</div>
	{/if}
{/if}
