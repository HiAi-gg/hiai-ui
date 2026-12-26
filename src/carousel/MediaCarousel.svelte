<!--
  @hiai-gg/hiai-ui/carousel — MediaCarousel
  Prebuilt multi-modal carousel supporting `image` (with optional Lightbox),
  `video` (native <video> or offline theme-reactive VideoShowcase), `quote`
  (editorial testimonial), and `card` (structured content slide).
-->
<script lang="ts">
	import { ChevronLeft, ChevronRight, Maximize2, Quote, X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { portal } from '../lib/portal.js';
	import { focusTrap, swipe } from '../lib/interactions/index.js';
	import VideoShowcase from '../fx/VideoShowcase.svelte';
	import Carousel, { type CarouselLayout } from './Carousel.svelte';
	import type { CarouselPaginationVariant, CarouselThumb } from './CarouselPagination.svelte';

	export interface MediaCarouselSlide {
		id: string;
		kind: 'image' | 'video' | 'quote' | 'card';
		title?: string;
		subtitle?: string;
		caption?: string;
		badge?: string;
		src?: string;
		poster?: string;
		alt?: string;
		gradient?: string;
		author?: string;
		role?: string;
		quote?: string;
		ctaLabel?: string;
		ctaHref?: string;
		bullets?: ReadonlyArray<string>;
		onCta?: () => void;
	}

	interface Props {
		slides: ReadonlyArray<MediaCarouselSlide>;
		index?: number;
		onChange?: (index: number) => void;
		layout?: CarouselLayout;
		pagination?: CarouselPaginationVariant | 'none';
		controls?: 'overlay' | 'header' | 'bottom' | 'none';
		loop?: boolean;
		autoplay?: number;
		slideEffect?: 'none' | 'scale' | 'depth';
		lightbox?: boolean;
		aspectClass?: string;
		title?: string;
		ariaLabel?: string;
		class?: string;
	}

	let {
		slides,
		index = $bindable(0),
		onChange,
		layout = 'single',
		pagination = 'thumbs',
		controls = 'overlay',
		loop = true,
		autoplay = 0,
		slideEffect = 'scale',
		lightbox = true,
		aspectClass = 'aspect-[16/9]',
		title,
		ariaLabel = 'Media carousel',
		class: className = '',
	}: Props = $props();

	let lightboxOpen = $state(false);
	let lightboxIdx = $state(0);

	const derivedThumbs = $derived<CarouselThumb[]>(
		slides.map((s, i) => ({
			label: s.title ?? s.author ?? `Slide ${i + 1}`,
			src: s.kind === 'image' ? s.src : s.poster,
			gradient:
				s.gradient ??
				(s.kind === 'quote'
					? 'linear-gradient(135deg, #312e81 0%, #6366f1 100%)'
					: s.kind === 'video'
						? 'linear-gradient(135deg, #0f172a 0%, #0d9488 100%)'
						: 'linear-gradient(135deg, #1e293b 0%, #475569 100%)'),
			badge: s.kind === 'video' ? 'VID' : s.kind === 'quote' ? 'TXT' : undefined,
		})),
	);

	function openLightbox(i: number) {
		lightboxIdx = i;
		lightboxOpen = true;
	}

	function closeLightbox() {
		lightboxOpen = false;
	}

	function stepLightbox(delta: number) {
		if (slides.length === 0) return;
		lightboxIdx = (lightboxIdx + delta + slides.length) % slides.length;
	}

	$effect(() => {
		if (!lightboxOpen || typeof window === 'undefined') return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				closeLightbox();
			} else if (e.key === 'ArrowRight') {
				e.preventDefault();
				stepLightbox(1);
			} else if (e.key === 'ArrowLeft') {
				e.preventDefault();
				stepLightbox(-1);
			}
		};
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		window.addEventListener('keydown', onKey);
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener('keydown', onKey);
		};
	});

	const activeLightboxSlide = $derived(slides[lightboxIdx]);
</script>

<Carousel
	items={slides}
	bind:index
	{onChange}
	{layout}
	{pagination}
	{controls}
	{loop}
	{autoplay}
	{slideEffect}
	{title}
	{ariaLabel}
	thumbs={derivedThumbs}
	class={className}
>
	{#snippet slide(item, i, isActive)}
		{#if item.kind === 'image'}
			<figure
				class={cn(
					'relative w-full overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)] bg-muted',
					aspectClass,
				)}
			>
				{#if item.src}
					<img
						src={item.src}
						alt={item.alt ?? item.title ?? `Slide ${i + 1}`}
						loading={i === 0 ? 'eager' : 'lazy'}
						class="h-full w-full object-cover"
					/>
				{:else}
					<div
						class="flex h-full w-full items-center justify-center p-6"
						style="background: {item.gradient ?? 'linear-gradient(135deg, #0f172a 0%, #127d77 100%)'};"
					>
						<div class="max-w-md space-y-1.5 text-center text-white">
							{#if item.badge}
								<span class="inline-flex rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md">
									{item.badge}
								</span>
							{/if}
							{#if item.title}
								<div class="text-xl font-extrabold tracking-tight drop-shadow sm:text-3xl">{item.title}</div>
							{/if}
							{#if item.subtitle}
								<p class="text-xs text-white/85 sm:text-sm">{item.subtitle}</p>
							{/if}
						</div>
					</div>
				{/if}

				{#if item.badge && item.src}
					<span class="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
						{item.badge}
					</span>
				{/if}

				{#if lightbox}
					<button
						type="button"
						onclick={() => openLightbox(i)}
						aria-label={`Open ${item.title ?? `slide ${i + 1}`} in fullscreen`}
						data-slot="media-carousel-lightbox-open"
						class="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
						style="touch-action: manipulation;"
					>
						<Maximize2 class="h-4 w-4" aria-hidden="true" />
					</button>
				{/if}

				{#if item.caption || (item.src && item.title)}
					<figcaption class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pb-3 pt-8 text-white">
						{#if item.src && item.title}
							<div class="text-sm font-bold sm:text-base">{item.title}</div>
						{/if}
						{#if item.caption}
							<div class="text-xs text-white/85">{item.caption}</div>
						{/if}
					</figcaption>
				{/if}
			</figure>
		{:else if item.kind === 'video'}
			{#if item.src}
				<div
					class={cn(
						'relative w-full overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)] bg-black',
						aspectClass,
					)}
				>
					<video
						src={item.src}
						poster={item.poster}
						controls
						playsinline
						preload="metadata"
						class="h-full w-full object-cover"
					>
						<track kind="captions" />
					</video>
					{#if item.title}
						<div class="pointer-events-none absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
							{item.title}
						</div>
					{/if}
				</div>
			{:else}
				<VideoShowcase
					title={item.title ?? 'Video Slide'}
					subtitle={item.subtitle ?? 'Drop any MP4/WebM src to play real video inside this carousel.'}
					badge={item.badge ?? 'VIDEO'}
					autoplay={isActive && autoplay > 0}
					class={aspectClass}
				/>
			{/if}
		{:else if item.kind === 'quote'}
			<div class="hiai-surface flex min-h-[220px] flex-col justify-between gap-4 p-6 sm:p-8">
				<div class="flex items-start justify-between gap-3">
					<Quote class="h-7 w-7 shrink-0 text-primary opacity-75" aria-hidden="true" />
					{#if item.badge}
						<span class="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-foreground">
							{item.badge}
						</span>
					{/if}
				</div>
				<blockquote class="text-base font-medium leading-relaxed text-foreground sm:text-xl">
					“{item.quote ?? item.subtitle ?? ''}”
				</blockquote>
				<div class="flex items-center gap-3 border-t border-border pt-3">
					<div
						class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
						aria-hidden="true"
					>
						{(item.author ?? 'H').slice(0, 1).toUpperCase()}
					</div>
					<div class="min-w-0">
						<div class="truncate text-sm font-bold text-foreground">{item.author ?? 'Anonymous'}</div>
						{#if item.role}
							<div class="truncate text-xs text-muted-foreground">{item.role}</div>
						{/if}
					</div>
				</div>
			</div>
		{:else}
			<article class="hiai-surface flex min-h-[220px] flex-col gap-3 p-5 sm:p-6">
				<div class="flex items-start justify-between gap-2">
					<div class="space-y-1">
						{#if item.badge}
							<span class="inline-flex rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-foreground">
								{item.badge}
							</span>
						{/if}
						{#if item.title}
							<h4 class="text-lg font-bold text-foreground">{item.title}</h4>
						{/if}
					</div>
				</div>
				{#if item.subtitle}
					<p class="text-sm text-muted-foreground">{item.subtitle}</p>
				{/if}
				{#if item.bullets && item.bullets.length > 0}
					<ul class="space-y-1.5 text-xs text-foreground">
						{#each item.bullets as bullet (bullet)}
							<li class="flex items-start gap-2">
								<span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true"></span>
								<span>{bullet}</span>
							</li>
						{/each}
					</ul>
				{/if}
				{#if item.ctaLabel}
					<div class="mt-auto pt-2">
						{#if item.ctaHref}
							<a
								href={item.ctaHref}
								class="inline-flex min-h-[36px] items-center rounded-[var(--radius-control)] bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
							>{item.ctaLabel}</a>
						{:else}
							<button
								type="button"
								onclick={() => item.onCta?.()}
								class="inline-flex min-h-[36px] items-center rounded-[var(--radius-control)] bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
							>{item.ctaLabel}</button>
						{/if}
					</div>
				{/if}
			</article>
		{/if}
	{/snippet}
</Carousel>

{#if lightboxOpen && activeLightboxSlide}
	<div
		use:portal
		role="dialog"
		aria-modal="true"
		aria-label={activeLightboxSlide.title ?? 'Media preview'}
		data-slot="media-carousel-lightbox"
		class="fixed inset-0 flex items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-6"
		style="z-index: var(--z-modal, 90);"
	>
		<div
			use:focusTrap={{ enabled: true, restoreFocus: true }}
			use:swipe={{
				axis: 'x',
				threshold: 50,
				onSwipeLeft: () => stepLightbox(1),
				onSwipeRight: () => stepLightbox(-1),
			}}
			class="relative flex max-h-[92dvh] w-full max-w-5xl flex-col gap-3"
		>
			<div class="flex items-center justify-between text-white">
				<div class="min-w-0">
					<div class="truncate text-sm font-bold sm:text-base">{activeLightboxSlide.title ?? `Slide ${lightboxIdx + 1}`}</div>
					<div class="font-mono text-xs text-white/70 tabular-nums">{lightboxIdx + 1} / {slides.length}</div>
				</div>
				<button
					type="button"
					onclick={closeLightbox}
					aria-label="Close preview"
					data-slot="lightbox-close"
					class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
				>
					<X class="h-5 w-5" aria-hidden="true" />
				</button>
			</div>

			<div class="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-[var(--radius-panel)] bg-black">
				{#if activeLightboxSlide.src && activeLightboxSlide.kind === 'image'}
					<img
						src={activeLightboxSlide.src}
						alt={activeLightboxSlide.alt ?? activeLightboxSlide.title ?? ''}
						class="max-h-full max-w-full object-contain"
					/>
				{:else if activeLightboxSlide.kind === 'video' && activeLightboxSlide.src}
					<video src={activeLightboxSlide.src} controls autoplay playsinline class="max-h-full max-w-full">
						<track kind="captions" />
					</video>
				{:else}
					<div
						class="flex h-full w-full flex-col items-center justify-center p-8 text-center text-white"
						style="background: {activeLightboxSlide.gradient ?? 'linear-gradient(135deg, #0f172a 0%, #127d77 100%)'};"
					>
						<div class="text-2xl font-extrabold sm:text-4xl">{activeLightboxSlide.title ?? activeLightboxSlide.author}</div>
						{#if activeLightboxSlide.subtitle || activeLightboxSlide.quote}
							<p class="mt-2 max-w-xl text-sm text-white/85 sm:text-base">{activeLightboxSlide.subtitle ?? activeLightboxSlide.quote}</p>
						{/if}
					</div>
				{/if}

				{#if slides.length > 1}
					<button
						type="button"
						onclick={() => stepLightbox(-1)}
						aria-label="Previous item"
						class="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
					>
						<ChevronLeft class="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
					</button>
					<button
						type="button"
						onclick={() => stepLightbox(1)}
						aria-label="Next item"
						class="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
					>
						<ChevronRight class="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
					</button>
				{/if}
			</div>

			{#if activeLightboxSlide.caption}
				<p class="text-center text-xs text-white/80 sm:text-sm">{activeLightboxSlide.caption}</p>
			{/if}
		</div>
	</div>
{/if}
