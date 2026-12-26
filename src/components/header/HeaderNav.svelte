<!--
  @hiai-gg/hiai-ui — HeaderNav (Desktop Top Navigation with Dropdown & Mega-Menu)
  Supports:
    - Flat links: `{ label, href, active }`
    - Single-column dropdown menus: `{ label, children: [...] }`
    - Multi-column mega-menus: `{ label, groups: [{ title, items: [...] }, ...] }`
  Hover-intent (140ms close delay), click toggle, Escape focus return, ArrowUp/ArrowDown
  keyboard navigation, outside pointerdown dismissal, and RTL-safe alignment.
-->
<script lang="ts">
	import { ChevronDown, ExternalLink } from 'lucide-svelte';
	import { cn } from '../../lib/utils.js';

	export interface HeaderNavChildItem {
		label: string;
		href?: string;
		description?: string;
		badge?: string;
		icon?: any;
		active?: boolean;
		external?: boolean;
		onSelect?: () => void;
	}

	export interface HeaderNavGroup {
		title: string;
		items: ReadonlyArray<HeaderNavChildItem>;
	}

	export interface HeaderNavItem {
		id?: string;
		label: string;
		href?: string;
		active?: boolean;
		align?: 'start' | 'center' | 'end';
		children?: ReadonlyArray<HeaderNavChildItem>;
		groups?: ReadonlyArray<HeaderNavGroup>;
	}

	interface Props {
		items: ReadonlyArray<HeaderNavItem>;
		/** Open dropdown menus on pointer hover in addition to click (default true). */
		openOnHover?: boolean;
		/** Optional aria-label for the desktop nav landmark. */
		ariaLabel?: string;
		/** Called when any nav link is clicked. Respects middle-click / Cmd / Ctrl for new tabs. */
		onNavigate?: (href: string) => void;
		class?: string;
	}

	let {
		items,
		openOnHover = true,
		ariaLabel = 'Primary',
		onNavigate,
		class: className,
	}: Props = $props();

	let rootEl = $state<HTMLElement | null>(null);
	let openKey = $state<string | null>(null);
	let closeTimer: ReturnType<typeof setTimeout> | null = null;
	const triggerRefs = new Map<string, HTMLButtonElement>();

	function itemKey(item: HeaderNavItem, idx: number): string {
		return item.id ?? item.href ?? `${item.label}-${idx}`;
	}

	function hasMenu(item: HeaderNavItem): boolean {
		return (item.children?.length ?? 0) > 0 || (item.groups?.length ?? 0) > 0;
	}

	function clearCloseTimer() {
		if (closeTimer) {
			clearTimeout(closeTimer);
			closeTimer = null;
		}
	}

	function scheduleClose() {
		clearCloseTimer();
		closeTimer = setTimeout(() => {
			openKey = null;
		}, 140);
	}

	function closeMenu(returnFocusKey?: string) {
		clearCloseTimer();
		openKey = null;
		if (returnFocusKey) {
			triggerRefs.get(returnFocusKey)?.focus();
		}
	}

	function registerTrigger(node: HTMLButtonElement, key: string) {
		triggerRefs.set(key, node);
		return {
			destroy() {
				triggerRefs.delete(key);
			},
		};
	}

	function handleNav(href: string | undefined, e: MouseEvent, onSelect?: () => void) {
		if (onSelect) {
			if (href && (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1)) return;
			e.preventDefault();
			onSelect();
			closeMenu();
			return;
		}
		if (href && onNavigate) {
			if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
			e.preventDefault();
			onNavigate(href);
		}
		closeMenu();
	}

	function handleTriggerKeyDown(e: KeyboardEvent, key: string) {
		if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
			if (e.key === 'ArrowDown') {
				e.preventDefault();
				openKey = key;
				queueMicrotask(() => {
					const panel = rootEl?.querySelector<HTMLElement>(`[data-header-menu-panel="${CSS.escape(key)}"]`);
					panel?.querySelector<HTMLElement>('a, button')?.focus();
				});
			}
		} else if (e.key === 'Escape' && openKey === key) {
			e.preventDefault();
			closeMenu(key);
		}
	}

	function handlePanelKeyDown(e: KeyboardEvent, key: string) {
		if (e.key === 'Escape') {
			e.preventDefault();
			closeMenu(key);
			return;
		}
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
		const panel = e.currentTarget as HTMLElement | null;
		if (!panel) return;
		const focusables = Array.from(panel.querySelectorAll<HTMLElement>('a, button')).filter(
			(el) => !el.hasAttribute('disabled'),
		);
		if (focusables.length === 0) return;
		const currentIdx = focusables.indexOf(document.activeElement as HTMLElement);
		e.preventDefault();
		if (e.key === 'Home') focusables[0]?.focus();
		else if (e.key === 'End') focusables[focusables.length - 1]?.focus();
		else if (e.key === 'ArrowDown') focusables[(currentIdx + 1) % focusables.length]?.focus();
		else focusables[currentIdx <= 0 ? focusables.length - 1 : currentIdx - 1]?.focus();
	}

	$effect(() => {
		if (!openKey || typeof document === 'undefined') return;
		const onPointerDown = (e: PointerEvent) => {
			if (rootEl && e.target instanceof Node && !rootEl.contains(e.target)) {
				closeMenu();
			}
		};
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && openKey) {
				e.preventDefault();
				closeMenu(openKey);
			}
		};
		document.addEventListener('pointerdown', onPointerDown, true);
		window.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('pointerdown', onPointerDown, true);
			window.removeEventListener('keydown', onKey);
		};
	});

	function alignClass(align: HeaderNavItem['align']): string {
		if (align === 'end') return 'end-0';
		if (align === 'center') return 'left-1/2 -translate-x-1/2';
		return 'start-0';
	}

	function megaGridClass(groupCount: number): string {
		if (groupCount >= 3) return 'grid-cols-3 min-w-[540px]';
		if (groupCount === 2) return 'grid-cols-2 min-w-[380px]';
		return 'grid-cols-1 min-w-[240px]';
	}
</script>

<nav
	bind:this={rootEl}
	data-slot="header-nav"
	class={cn('hidden items-center gap-1 lg:flex', className)}
	aria-label={ariaLabel}
>
	{#each items as item, idx (itemKey(item, idx))}
		{@const key = itemKey(item, idx)}
		{#if hasMenu(item)}
			{@const isOpen = openKey === key}
			{@const isMega = (item.groups?.length ?? 0) > 0}
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				class="relative"
				onmouseenter={() => {
					if (!openOnHover) return;
					clearCloseTimer();
					openKey = key;
				}}
				onmouseleave={() => {
					if (!openOnHover) return;
					scheduleClose();
				}}
			>
				<button
					type="button"
					use:registerTrigger={key}
					aria-expanded={isOpen}
					aria-haspopup="menu"
					data-slot="header-nav-trigger"
					onclick={() => {
						clearCloseTimer();
						openKey = isOpen ? null : key;
					}}
					onkeydown={(e) => handleTriggerKeyDown(e, key)}
					class={cn(
						'inline-flex h-8 items-center gap-1 rounded-full px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
						isOpen || item.active
							? 'bg-accent text-accent-foreground'
							: 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
					)}
				>
					<span>{item.label}</span>
					<ChevronDown
						class={cn('h-3.5 w-3.5 shrink-0 transition-transform duration-150', isOpen && 'rotate-180')}
						aria-hidden="true"
					/>
				</button>

				{#if isOpen}
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<div
						role="menu"
						tabindex="-1"
						aria-label={item.label}
						data-slot="header-nav-panel"
						data-header-menu-panel={key}
						onkeydown={(e) => handlePanelKeyDown(e, key)}
						class={cn(
							'hiai-popover-surface absolute top-full mt-2 max-w-[calc(100vw-2rem)] rounded-[var(--radius-panel)] p-2 text-popover-foreground shadow-xl',
							isMega ? 'grid gap-3 p-3.5 ' + megaGridClass(item.groups?.length ?? 1) : 'flex min-w-[230px] flex-col gap-0.5',
							alignClass(item.align),
						)}
						style="z-index: var(--z-popover, 80);"
					>
						{#if isMega}
							{#each item.groups ?? [] as grp (grp.title)}
								<div class="min-w-0 space-y-1">
									<div class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
										{grp.title}
									</div>
									<div class="flex flex-col gap-0.5">
										{#each grp.items as child (child.label + (child.href ?? ''))}
											{@const ChildIcon = child.icon}
											{#if child.href}
												<a
													role="menuitem"
													href={child.href}
													target={child.external ? '_blank' : undefined}
													rel={child.external ? 'noopener noreferrer' : undefined}
													aria-current={child.active ? 'page' : undefined}
													onclick={(e) => handleNav(child.href, e, child.onSelect)}
													class={cn(
														'flex items-start gap-2.5 rounded-[var(--radius-control)] px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
														child.active ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-accent/70',
													)}
												>
													{#if ChildIcon}
														<ChildIcon class="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
													{/if}
													<span class="min-w-0 flex-1">
														<span class="flex items-center gap-1.5 font-semibold">
															<span class="truncate">{child.label}</span>
															{#if child.badge}
																<span class="rounded-full bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold text-primary">{child.badge}</span>
															{/if}
															{#if child.external}
																<ExternalLink class="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
															{/if}
														</span>
														{#if child.description}
															<span class="mt-0.5 block line-clamp-2 text-[11px] leading-snug text-muted-foreground">{child.description}</span>
														{/if}
													</span>
												</a>
											{:else}
												<button
													type="button"
													role="menuitem"
													onclick={(e) => handleNav(undefined, e, child.onSelect)}
													class={cn(
														'flex w-full items-start gap-2.5 rounded-[var(--radius-control)] px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
														child.active ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-accent/70',
													)}
												>
													{#if ChildIcon}
														<ChildIcon class="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
													{/if}
													<span class="min-w-0 flex-1">
														<span class="flex items-center gap-1.5 font-semibold">
															<span class="truncate">{child.label}</span>
															{#if child.badge}
																<span class="rounded-full bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold text-primary">{child.badge}</span>
															{/if}
														</span>
														{#if child.description}
															<span class="mt-0.5 block line-clamp-2 text-[11px] leading-snug text-muted-foreground">{child.description}</span>
														{/if}
													</span>
												</button>
											{/if}
										{/each}
									</div>
								</div>
							{/each}
						{:else}
							{#each item.children ?? [] as child (child.label + (child.href ?? ''))}
								{@const ChildIcon = child.icon}
								{#if child.href}
									<a
										role="menuitem"
										href={child.href}
										target={child.external ? '_blank' : undefined}
										rel={child.external ? 'noopener noreferrer' : undefined}
										aria-current={child.active ? 'page' : undefined}
										onclick={(e) => handleNav(child.href, e, child.onSelect)}
										class={cn(
											'flex items-start gap-2.5 rounded-[var(--radius-control)] px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
											child.active ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-accent/70',
										)}
									>
										{#if ChildIcon}
											<ChildIcon class="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
										{/if}
										<span class="min-w-0 flex-1">
											<span class="flex items-center gap-1.5 font-semibold">
												<span class="truncate">{child.label}</span>
												{#if child.badge}
													<span class="rounded-full bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold text-primary">{child.badge}</span>
												{/if}
												{#if child.external}
													<ExternalLink class="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
												{/if}
											</span>
											{#if child.description}
												<span class="mt-0.5 block line-clamp-2 text-[11px] leading-snug text-muted-foreground">{child.description}</span>
											{/if}
										</span>
									</a>
								{:else}
									<button
										type="button"
										role="menuitem"
										onclick={(e) => handleNav(undefined, e, child.onSelect)}
										class={cn(
											'flex w-full items-start gap-2.5 rounded-[var(--radius-control)] px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
											child.active ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-accent/70',
										)}
									>
										{#if ChildIcon}
											<ChildIcon class="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
										{/if}
										<span class="min-w-0 flex-1">
											<span class="flex items-center gap-1.5 font-semibold">
												<span class="truncate">{child.label}</span>
												{#if child.badge}
													<span class="rounded-full bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold text-primary">{child.badge}</span>
												{/if}
											</span>
											{#if child.description}
												<span class="mt-0.5 block line-clamp-2 text-[11px] leading-snug text-muted-foreground">{child.description}</span>
											{/if}
										</span>
									</button>
								{/if}
							{/each}
						{/if}
					</div>
				{/if}
			</div>
		{:else if item.href}
			<a
				href={item.href}
				onclick={(e) => handleNav(item.href, e)}
				aria-current={item.active ? 'page' : undefined}
				class={cn(
					'inline-flex h-8 items-center rounded-full px-3 text-sm font-medium transition-colors',
					item.active
						? 'bg-accent text-accent-foreground'
						: 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
				)}
			>
				{item.label}
			</a>
		{/if}
	{/each}
</nav>
