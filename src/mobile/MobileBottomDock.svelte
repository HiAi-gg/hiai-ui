<!--
  @hiai-gg/hiai-ui — MobileBottomDock
  Supports 3 mobile navigation patterns:
    - variant="scrollable" (default, HiAi-Sound pattern): horizontal scroll without scrollbar,
      edge fade hints, auto-centering active item, 44px touch targets, optional Menu trigger.
    - variant="bar": classic full-width 3–5 tab icon + label bar.
    - variant="floating-icons": compact centered floating pill for 3–5 icon items.
  Publishes its rendered height to `--bottom-nav-offset` via ResizeObserver.
  Default `mobileOnly="lg"` shows on Mobile & Tablet (<1024px) and hides on Desktop (>=1024px).
-->
<script lang="ts">
	import { Menu, X, ChevronUp } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { rovingTabindex } from '../lib/interactions/keyboard.js';

	export interface MobileDockItem {
		id: string;
		label: string;
		href?: string;
		// Supports lucide-svelte 0.5x and Svelte 5 Component icons (including @jis3r/icons)
		icon?: any;
		badge?: string | number;
		onSelect?: () => void;
	}

	interface Props {
		items: ReadonlyArray<MobileDockItem>;
		activeId?: string;
		variant?: 'scrollable' | 'bar' | 'floating-icons';
		showMenuTrigger?: boolean;
		menuLabel?: string;
		onMenuTrigger?: () => void;
		onSelect?: (item: MobileDockItem) => void;
		hideOnScroll?: boolean;
		/** Responsive visibility: 'lg' (<1024px), 'md' (<768px), 'sm' (<640px), true (alias 'md'), false (always visible) */
		mobileOnly?: boolean | 'sm' | 'md' | 'lg';
		/** Allow user to collapse/hide the dock with an explicit close button */
		dismissible?: boolean;
		dismissed?: boolean;
		dismissLabel?: string;
		restoreLabel?: string;
		publishOffset?: boolean;
		ariaLabel?: string;
		class?: string;
	}

	let {
		items,
		activeId = '',
		variant = 'scrollable',
		showMenuTrigger = false,
		menuLabel = 'Open menu',
		onMenuTrigger,
		onSelect,
		hideOnScroll = false,
		mobileOnly = 'lg',
		dismissible = false,
		dismissed = $bindable(false),
		dismissLabel = 'Hide bottom menu',
		restoreLabel = 'Menu',
		publishOffset = true,
		ariaLabel = 'Bottom navigation',
		class: className = '',
	}: Props = $props();

	let dockEl = $state<HTMLElement | null>(null);
	let scrollEl = $state<HTMLDivElement | null>(null);
	let hidden = $state(false);
	let lastScrollY = 0;

	const hideClass = $derived(
		mobileOnly === false
			? ''
			: mobileOnly === 'sm'
				? 'sm:hidden'
				: mobileOnly === 'lg'
					? 'lg:hidden'
					: 'md:hidden',
	);

	const mobileOnlyKey = $derived(
		mobileOnly === false ? 'false' : mobileOnly === true ? 'md' : mobileOnly,
	);

	const tabEls = new Map<string, HTMLElement>();

	function registerTab(node: HTMLElement, id: string) {
		tabEls.set(id, node);
		return {
			destroy() {
				tabEls.delete(id);
			},
		};
	}

	$effect(() => {
		if (variant !== 'scrollable' || !activeId || !scrollEl) return;
		const el = tabEls.get(activeId);
		if (!el) return;
		const target = el.offsetLeft + el.offsetWidth / 2 - scrollEl.clientWidth / 2;
		try {
			scrollEl.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
		} catch {
			scrollEl.scrollLeft = Math.max(0, target);
		}
	});

	$effect(() => {
		if (!publishOffset || typeof document === 'undefined') return;
		const root = document.documentElement;
		if (!dockEl || dismissed || hidden) {
			root.style.removeProperty('--mobile-dock-height');
			return;
		}
		const update = () => {
			if (!dockEl || dismissed || hidden) {
				root.style.removeProperty('--mobile-dock-height');
				return;
			}
			const style = getComputedStyle(dockEl);
			if (style.display === 'none' || style.visibility === 'hidden') {
				return;
			}
			const rect = dockEl.getBoundingClientRect();
			if (rect.height > 0) {
				root.style.setProperty('--mobile-dock-height', `${Math.ceil(rect.height)}px`);
			}
		};
		update();
		queueMicrotask(update);
		const raf = typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame(update) : 0;
		const settleTimer = window.setTimeout(update, 60);
		const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
		ro?.observe(dockEl);
		window.addEventListener('resize', update, { passive: true });
		window.addEventListener('orientationchange', update, { passive: true });
		const mql =
			mobileOnly !== false && typeof window.matchMedia === 'function'
				? window.matchMedia(mobileOnly === 'sm' ? '(max-width: 639px)' : mobileOnly === 'lg' ? '(max-width: 1023px)' : '(max-width: 767px)')
				: null;
		mql?.addEventListener?.('change', update);
		return () => {
			if (raf && typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(raf);
			window.clearTimeout(settleTimer);
			ro?.disconnect();
			window.removeEventListener('resize', update);
			window.removeEventListener('orientationchange', update);
			mql?.removeEventListener?.('change', update);
			root.style.removeProperty('--mobile-dock-height');
		};
	});

	$effect(() => {
		if (!hideOnScroll || typeof window === 'undefined') {
			hidden = false;
			return;
		}
		lastScrollY = window.scrollY;
		const onScroll = () => {
			const y = window.scrollY;
			if (y < 48) hidden = false;
			else if (y > lastScrollY + 12) hidden = true;
			else if (y < lastScrollY - 12) hidden = false;
			lastScrollY = y;
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});

	function handleItemClick(item: MobileDockItem) {
		item.onSelect?.();
		onSelect?.(item);
	}
</script>

{#if dismissed}
	<div
		class={cn('fixed inset-x-0 bottom-2 flex justify-center pointer-events-none', hideClass)}
		style="z-index: var(--z-bottom-dock, 45); padding-bottom: env(safe-area-inset-bottom);"
		data-slot="mobile-bottom-dock-restore"
	>
		<button
			type="button"
			onclick={() => (dismissed = false)}
			aria-label="Show bottom menu"
			class="hiai-popover-surface pointer-events-auto inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-foreground transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
		>
			<ChevronUp class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
			<span>{restoreLabel}</span>
		</button>
	</div>
{:else}
	<nav
		bind:this={dockEl}
		aria-label={ariaLabel}
		data-slot="mobile-bottom-dock"
		data-variant={variant}
		data-mobile-only={mobileOnlyKey}
		data-publish-offset={publishOffset ? 'true' : undefined}
		data-hidden={hidden ? 'true' : undefined}
		class={cn(
			'fixed inset-x-0 bottom-0 transition-transform duration-200 ease-out',
			variant === 'floating-icons' && 'pointer-events-none',
			hideClass,
			hidden && 'translate-y-full pointer-events-none',
			className,
		)}
		style="z-index: var(--z-bottom-dock, 45); padding: 0 max(var(--dock-margin, 0px), env(safe-area-inset-left)) calc(max(var(--dock-margin, 0px), 0.35rem) + env(safe-area-inset-bottom)) max(var(--dock-margin, 0px), env(safe-area-inset-right));"
	>
		<div
			class={cn(
				'hiai-dock-shell flex items-center border-[var(--surface-border)] bg-[var(--surface-bg)]',
				variant === 'floating-icons'
					? 'pointer-events-auto mx-auto w-fit max-w-[calc(100vw-1.5rem)] gap-1 rounded-full border px-2 py-1.5 shadow-xl'
					: 'border-t px-2 py-2',
			)}
			style="
				border-radius: {variant === 'floating-icons' ? '9999px' : 'var(--dock-radius, 0px)'};
				border-width: var(--border-width, 1px);
				backdrop-filter: blur(var(--surface-blur)) saturate(var(--surface-saturate));
				-webkit-backdrop-filter: blur(var(--surface-blur)) saturate(var(--surface-saturate));
				box-shadow: var(--surface-shadow), var(--surface-highlight);
			"
		>
			{#if showMenuTrigger && variant !== 'floating-icons'}
				<button
					type="button"
					onclick={() => onMenuTrigger?.()}
					aria-label={menuLabel}
					data-slot="mobile-dock-menu"
					class="mr-1.5 inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-elevated)] text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<Menu class="h-5 w-5" aria-hidden="true" />
				</button>
			{/if}

			{#if variant === 'scrollable'}
				<div
					bind:this={scrollEl}
					use:rovingTabindex={{ orientation: 'horizontal' }}
					class="hiai-no-scrollbar hiai-dock-fade flex flex-1 items-center gap-1.5 overflow-x-auto scroll-smooth px-1"
				>
					{#each items as item (item.id)}
						{@const active = item.id === activeId}
						{@const ItemIcon = item.icon}
						{#if item.href}
							<a
								href={item.href}
								use:registerTab={item.id}
								onclick={() => handleItemClick(item)}
								aria-current={active ? 'page' : undefined}
								class={cn(
									'relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									active
										? 'border-transparent bg-primary text-primary-foreground'
										: 'border-[var(--surface-border)] bg-card text-foreground hover:bg-accent',
								)}
							>
								{#if ItemIcon}
									<ItemIcon size={16} aria-hidden="true" />
								{/if}
								<span>{item.label}</span>
								{#if item.badge !== undefined && item.badge !== ''}
									<span class="ml-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-background/25 px-1.5 text-[11px] font-semibold">
										{item.badge}
									</span>
								{/if}
							</a>
						{:else}
							<button
								type="button"
								use:registerTab={item.id}
								onclick={() => handleItemClick(item)}
								aria-current={active ? 'page' : undefined}
								class={cn(
									'relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									active
										? 'border-transparent bg-primary text-primary-foreground'
										: 'border-[var(--surface-border)] bg-card text-foreground hover:bg-accent',
								)}
							>
								{#if ItemIcon}
									<ItemIcon size={16} aria-hidden="true" />
								{/if}
								<span>{item.label}</span>
								{#if item.badge !== undefined && item.badge !== ''}
									<span class="ml-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-background/25 px-1.5 text-[11px] font-semibold">
										{item.badge}
									</span>
								{/if}
							</button>
						{/if}
					{/each}
				</div>
			{:else if variant === 'floating-icons'}
				<div class="flex items-center gap-1" use:rovingTabindex={{ orientation: 'horizontal' }}>
					{#each items as item (item.id)}
						{@const active = item.id === activeId}
						{@const ItemIcon = item.icon}
						{#if item.href}
							<a
								href={item.href}
								onclick={() => handleItemClick(item)}
								aria-label={item.label}
								aria-current={active ? 'page' : undefined}
								title={item.label}
								class={cn(
									'relative inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									active
										? 'bg-primary px-3.5 text-primary-foreground shadow-sm'
										: 'w-11 px-0 text-muted-foreground hover:bg-accent hover:text-foreground',
								)}
							>
								{#if ItemIcon}
									<ItemIcon size={18} aria-hidden="true" />
								{:else}
									<span class="text-[11px]">{item.label.slice(0, 2)}</span>
								{/if}
								{#if active}
									<span class="hidden whitespace-nowrap sm:inline">{item.label}</span>
								{/if}
								{#if item.badge !== undefined && item.badge !== ''}
									<span class="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground">
										{item.badge}
									</span>
								{/if}
							</a>
						{:else}
							<button
								type="button"
								onclick={() => handleItemClick(item)}
								aria-label={item.label}
								aria-current={active ? 'page' : undefined}
								title={item.label}
								class={cn(
									'relative inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									active
										? 'bg-primary px-3.5 text-primary-foreground shadow-sm'
										: 'w-11 px-0 text-muted-foreground hover:bg-accent hover:text-foreground',
								)}
							>
								{#if ItemIcon}
									<ItemIcon size={18} aria-hidden="true" />
								{:else}
									<span class="text-[11px]">{item.label.slice(0, 2)}</span>
								{/if}
								{#if active}
									<span class="hidden whitespace-nowrap sm:inline">{item.label}</span>
								{/if}
								{#if item.badge !== undefined && item.badge !== ''}
									<span class="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground">
										{item.badge}
									</span>
								{/if}
							</button>
						{/if}
					{/each}
				</div>
			{:else}
				<div class="flex flex-1 items-center justify-around gap-1" use:rovingTabindex={{ orientation: 'horizontal' }}>
					{#each items as item (item.id)}
						{@const active = item.id === activeId}
						{@const ItemIcon = item.icon}
						{#if item.href}
							<a
								href={item.href}
								onclick={() => handleItemClick(item)}
								aria-current={active ? 'page' : undefined}
								class={cn(
									'relative flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)] px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
								)}
							>
								<span class={cn(
									'relative inline-flex items-center justify-center rounded-full px-3 py-1 transition-colors',
									active && 'bg-accent text-accent-foreground',
								)}>
									{#if ItemIcon}
										<ItemIcon size={18} aria-hidden="true" />
									{/if}
									{#if item.badge !== undefined && item.badge !== ''}
										<span class="absolute -right-1 -top-1 inline-flex min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
											{item.badge}
										</span>
									{/if}
								</span>
								<span class="max-w-full truncate">{item.label}</span>
							</a>
						{:else}
							<button
								type="button"
								onclick={() => handleItemClick(item)}
								aria-current={active ? 'page' : undefined}
								class={cn(
									'relative flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)] px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
								)}
							>
								<span class={cn(
									'relative inline-flex items-center justify-center rounded-full px-3 py-1 transition-colors',
									active && 'bg-accent text-accent-foreground',
								)}>
									{#if ItemIcon}
										<ItemIcon size={18} aria-hidden="true" />
									{/if}
									{#if item.badge !== undefined && item.badge !== ''}
										<span class="absolute -right-1 -top-1 inline-flex min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
											{item.badge}
										</span>
									{/if}
								</span>
								<span class="max-w-full truncate">{item.label}</span>
							</button>
						{/if}
					{/each}
				</div>
			{/if}

			{#if dismissible}
				<button
					type="button"
					onclick={() => (dismissed = true)}
					aria-label={dismissLabel}
					data-slot="mobile-dock-close"
					class={cn(
						'ml-1 inline-flex shrink-0 items-center justify-center border border-[var(--surface-border)] bg-[var(--surface-elevated)] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
						variant === 'floating-icons' ? 'h-11 w-11 rounded-full' : 'min-h-[44px] min-w-[44px] rounded-[var(--radius-control)]',
					)}
				>
					<X class="h-4 w-4" aria-hidden="true" />
				</button>
			{/if}
		</div>
	</nav>
{/if}

<style>
	.hiai-dock-fade {
		-webkit-mask-image: linear-gradient(to right, transparent 0, black 10px, black calc(100% - 16px), transparent 100%);
		mask-image: linear-gradient(to right, transparent 0, black 10px, black calc(100% - 16px), transparent 100%);
	}
</style>
