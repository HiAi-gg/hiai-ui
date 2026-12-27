<!--
  @hiai-gg/hiai-ui — FloatingContacts
  Unified FAB speed-dial merging custom quick actions + contact channel presets
  (Telegram, WhatsApp, Email, Phone, Maps, Social, Inquiry, Chat).
  Obeys strict Escape + capture-phase outside click dismissal.
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import {
		MessageCircle,
		Mail,
		Phone,
		MapPin,
		Send,
		X,
		FileText,
		Globe,
	} from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { getFloatingDockPosition, type FloatingDockPosition } from './FloatingDock.svelte';

	export type ContactChannel =
		| 'telegram'
		| 'whatsapp'
		| 'email'
		| 'phone'
		| 'maps'
		| 'website'
		| 'inquiry'
		| 'chat';

	export interface FloatingActionItem {
		id?: string;
		label: string;
		// lucide-svelte 0.5x icons are class constructors; also supports Svelte 5 Component icons
		icon?: any;
		href?: string;
		external?: boolean;
		action?: () => void;
	}

	interface Props {
		/** Custom action items */
		items?: ReadonlyArray<FloatingActionItem>;
		/** Convenient contact channel map (merged with items) */
		channels?: Partial<Record<ContactChannel, string>>;
		onOpenChat?: () => void;
		onOpenInquiry?: () => void;
		label?: string;
		closeLabel?: string;
		/** When used standalone outside FloatingDock, applies fixed positioning */
		standalone?: boolean;
		/** Optional explicit corner; defaults to parent FloatingDock position or bottom-right */
		position?: FloatingDockPosition;
		/** Optional custom trigger icon (defaults to MessageCircle) */
		triggerIcon?: any;
		class?: string;
	}

	let {
		items = [],
		channels = {},
		onOpenChat,
		onOpenInquiry,
		label = 'Quick contacts',
		closeLabel = 'Close quick contacts',
		standalone = false,
		position,
		triggerIcon = MessageCircle,
		class: className = '',
	}: Props = $props();

	const TriggerIcon = $derived(triggerIcon);

	const dockPos = getFloatingDockPosition();
	const resolvedPosition = $derived<FloatingDockPosition>(position ?? dockPos?.() ?? 'bottom-right');
	const isLeft = $derived(resolvedPosition === 'bottom-left');

	let open = $state(false);
	let rootEl = $state<HTMLDivElement | null>(null);

	const CHANNEL_META: Record<
		ContactChannel,
		{ label: string; icon: any }
	> = {
		chat: { label: 'Chat', icon: MessageCircle },
		telegram: { label: 'Telegram', icon: Send },
		whatsapp: { label: 'WhatsApp', icon: MessageCircle },
		email: { label: 'Email', icon: Mail },
		phone: { label: 'Phone', icon: Phone },
		maps: { label: 'Maps', icon: MapPin },
		website: { label: 'Website', icon: Globe },
		inquiry: { label: 'Inquiry', icon: FileText },
	};

	const resolvedItems = $derived.by(() => {
		const list: FloatingActionItem[] = [...items];
		if (onOpenChat) {
			list.push({ id: 'chat', label: 'Chat', icon: MessageCircle, action: onOpenChat });
		}
		if (onOpenInquiry) {
			list.push({ id: 'inquiry', label: 'Inquiry', icon: FileText, action: onOpenInquiry });
		}
		for (const [key, rawHref] of Object.entries(channels)) {
			if (!rawHref) continue;
			const ch = key as ContactChannel;
			const meta = CHANNEL_META[ch];
			if (!meta) continue;
			const href =
				ch === 'email' && !rawHref.startsWith('mailto:')
					? `mailto:${rawHref}`
					: ch === 'phone' && !rawHref.startsWith('tel:')
						? `tel:${rawHref}`
						: rawHref;
			list.push({
				id: ch,
				label: meta.label,
				icon: meta.icon,
				href,
				external: href.startsWith('http'),
			});
		}
		return list;
	});

	function close() {
		open = false;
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
			if (rootEl && e.target instanceof Node && !rootEl.contains(e.target)) {
				close();
			}
		};
		window.addEventListener('keydown', onKey);
		document.addEventListener('pointerdown', onPointerDown, true);
		return () => {
			window.removeEventListener('keydown', onKey);
			document.removeEventListener('pointerdown', onPointerDown, true);
		};
	});
</script>

<div
	bind:this={rootEl}
	data-slot="floating-contacts"
	data-position={resolvedPosition}
	class={cn(
		'pointer-events-auto relative flex flex-col gap-2',
		isLeft ? 'items-start' : 'items-end',
		standalone && (isLeft ? 'fixed left-4 z-[var(--z-floating)]' : 'fixed right-4 z-[var(--z-floating)]'),
		className,
	)}
	style={standalone
		? 'bottom: calc(1rem + var(--bottom-nav-offset, 0px) + var(--compare-tray-offset, 0px) + env(safe-area-inset-bottom));'
		: undefined}
>
	{#if open && resolvedItems.length > 0}
		<div
			role="menu"
			aria-label={label}
			class={cn('flex flex-col gap-2 pb-1', isLeft ? 'items-start' : 'items-end')}
		>
			{#each resolvedItems as item, idx (item.id ?? `${item.label}-${idx}`)}
				{@const ActionIcon = item.icon ?? MessageCircle}
				{#if item.href}
					<a
						role="menuitem"
						href={item.href}
						target={item.external ? '_blank' : undefined}
						rel={item.external ? 'noopener noreferrer' : undefined}
						onclick={close}
						class="hiai-popover-surface inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-medium text-popover-foreground transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						{#if isLeft}
							<ActionIcon size={16} aria-hidden="true" />
							<span>{item.label}</span>
						{:else}
							<span>{item.label}</span>
							<ActionIcon size={16} aria-hidden="true" />
						{/if}
					</a>
				{:else}
					<button
						type="button"
						role="menuitem"
						onclick={() => {
							close();
							item.action?.();
						}}
						class="hiai-popover-surface inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-medium text-popover-foreground transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						{#if isLeft}
							<ActionIcon size={16} aria-hidden="true" />
							<span>{item.label}</span>
						{:else}
							<span>{item.label}</span>
							<ActionIcon size={16} aria-hidden="true" />
						{/if}
					</button>
				{/if}
			{/each}
		</div>
	{/if}

	<button
		type="button"
		onclick={() => (open = !open)}
		aria-expanded={open}
		aria-label={open ? closeLabel : label}
		class="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
	>
		{#if open}
			<X class="h-5 w-5" aria-hidden="true" />
		{:else}
			<TriggerIcon class="h-5 w-5" aria-hidden="true" />
		{/if}
	</button>
</div>
