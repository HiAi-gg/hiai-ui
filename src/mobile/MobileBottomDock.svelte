<!--
  @hiai-gg/hiai-ui — MobileBottomDock
  Inspired by the HiAi-Sound scrollable pill dock pattern:
    - variant="scrollable" (default): horizontal scroll without scrollbar, edge fade hints,
      auto-centering active item, 44px touch targets, optional pinned Menu trigger.
    - variant="bar": classic 3–5 tab icon + label bar.
  Publishes its rendered height to CSS variable `--bottom-nav-offset` via ResizeObserver
  so FloatingDock / ScrollToTop / page content never collide with the dock.
  Adapts visually to [data-style="glass" | "material" | "hiai" | "minimal" | "brutal" | "editorial"].
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import { Menu } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface MobileDockItem {
		id: string;
		label: string;
		href?: string;
		// Supports both lucide-svelte 0.5x and Svelte 5 Component icons (including @jis3r/icons)
		icon?: any;
		badge?: string | number;
		onSelect?: () => void;
	}

	interface Props {
		items: ReadonlyArray<MobileDockItem>;
		activeId?: string;
		variant?: 'scrollable' | 'bar';
		/** Show pinned menu button on the left (opens companion MobileDrawer) */
		showMenuTrigger?: boolean;
		menuLabel?: string;
		onMenuTrigger?: () => void;
		onSelect?: (item: MobileDockItem) => void;
		/** Hide dock when scrolling down on mobile */
		hideOnScroll?: boolean;
		/** Only show below md breakpoint by default */
		mobileOnly?: boolean;
		/** Publish rendered height to :root `--bottom-nav-offset` */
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
		mobileOnly = true,
		publishOffset = true,
		ariaLabel = 'Bottom navigation',
		class: className = '',
	}: Props = $props();

	let dockEl = $state<HTMLElement | null>(null);
	let scrollEl = $state<HTMLDivElement | null>(null);
	let hidden = $state(false);
	let lastScrollY = 0;

	const tabEls = new Map<string, HTMLElement>();

	function registerTab(node: HTMLElement, id: string) {
		tabEls.set(id, node);
		return {
			destroy() {
				tabEls.delete(id);
			},
		};
	}

	// Auto-center active pill in scrollable mode (HiAi-Sound scrollDockToMode pattern)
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

	// Publish dock height to `--bottom-nav-offset` so FloatingDock stays clear
	$effect(() => {
		if (!publishOffset || typeof document === 'undefined' || !dockEl) return;
		const root = document.documentElement;
		const update = () => {
			if (!dockEl || hidden) {
				root.style.setProperty('--bottom-nav-offset', '0px');
				return;
			}
			const rect = dockEl.getBoundingClientRect();
			const visible = rect.height > 0 && getComputedStyle(dockEl).display !== 'none';
			root.style.setProperty('--bottom-nav-offset', visible ? `${Math.ceil(rect.height)}px` : '0px');
		};
		update();
		const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
		ro?.observe(dockEl);
		window.addEventListener('resize', update, { passive: true });
		return () => {
			ro?.disconnect();
			window.removeEventListener('resize', update);
			root.style.setProperty('--bottom-nav-offset', '0px');
		};
	});

	// Optional hide-on-scroll
	$effect(() => {
		if (!hideOnScroll || typeof window === 'undefined') {
			hidden = false;
			return;
		}
		lastScrollY = window.scrollY;
		const onScroll = () => {
			const y = window.scrollY;
			if (y < 48) {
				hidden = false;
			} else if (y > lastScrollY + 12) {
				hidden = true;
			} else if (y < lastScrollY - 12) {
				hidden = false;
			}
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

<nav
	bind:this={dockEl}
	aria-label={ariaLabel}
	data-slot="mobile-bottom-dock"
	data-variant={variant}
	class={cn(
		'fixed inset-x-0 bottom-0 z-[var(--z-bottom-dock)] transition-transform duration-200 ease-out',
		mobileOnly && 'md:hidden',
		hidden && 'translate-y-full pointer-events-none',
		className,
	)}
	style="padding: 0 var(--dock-margin, 0px) calc(var(--dock-margin, 0px) + env(safe-area-inset-bottom));"
>
	<div
		class={cn(
			'hiai-dock-shell flex items-center border-t border-[var(--surface-border)] bg-[var(--surface-bg)] px-2 py-2',
		)}
		style="
			border-radius: var(--dock-radius, 0px);
			border-width: var(--border-width, 1px);
			backdrop-filter: blur(var(--surface-blur)) saturate(var(--surface-saturate));
			-webkit-backdrop-filter: blur(var(--surface-blur)) saturate(var(--surface-saturate));
			box-shadow: var(--surface-shadow), var(--surface-highlight);
		"
	>
		{#if showMenuTrigger}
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
				class="hiai-no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto scroll-smooth px-0.5"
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
								'relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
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
								<span class="ml-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-background/20 px-1.5 text-[11px] font-semibold">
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
								'relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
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
								<span class="ml-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-background/20 px-1.5 text-[11px] font-semibold">
									{item.badge}
								</span>
							{/if}
						</button>
					{/if}
				{/each}
			</div>
		{:else}
			<div class="flex flex-1 items-center justify-around gap-1">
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
							<span class="truncate max-w-full">{item.label}</span>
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
							<span class="truncate max-w-full">{item.label}</span>
						</button>
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</nav>
