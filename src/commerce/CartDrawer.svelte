<!--
  @hiai-gg/hiai-ui/commerce — CartDrawer
  Portaled right-side shopping bag drawer with quantity steppers, pastel pill badges,
  subtotal/discount summary, Escape/backdrop dismissal, and explicit × close button.
-->
<script lang="ts">
	import { X, ShoppingBag, Minus, Plus, Trash2 } from 'lucide-svelte';
	import { portal } from '../lib/portal.js';
	import { cn } from '../lib/utils.js';

	export interface CartDrawerItem {
		id: string;
		name: string;
		variant?: string;
		priceCents: number;
		quantity: number;
		badge?: string;
		badgeTone?: 'mint' | 'tangerine' | 'periwinkle';
	}

	interface Props {
		open?: boolean;
		items: ReadonlyArray<CartDrawerItem>;
		currencySymbol?: string;
		title?: string;
		checkoutLabel?: string;
		onUpdateQty?: (id: string, nextQty: number) => void;
		onRemove?: (id: string) => void;
		onCheckout?: () => void;
		onClose?: () => void;
		class?: string;
	}

	let {
		open = $bindable(false),
		items,
		currencySymbol = '$',
		title = 'Your Bag',
		checkoutLabel = 'Checkout',
		onUpdateQty,
		onRemove,
		onCheckout,
		onClose,
		class: className = '',
	}: Props = $props();

	const totalCount = $derived(items.reduce((s, i) => s + i.quantity, 0));
	const subtotalCents = $derived(items.reduce((s, i) => s + i.priceCents * i.quantity, 0));

	function fmt(cents: number): string {
		return `${currencySymbol}${(cents / 100).toFixed(2)}`;
	}

	function close() {
		open = false;
		onClose?.();
	}

	$effect(() => {
		if (!open || typeof window === 'undefined') return;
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

	const pillClass = (tone?: CartDrawerItem['badgeTone']) =>
		tone === 'tangerine'
			? 'bg-[#FFE0D4] text-[#5E1E09]'
			: tone === 'periwinkle'
				? 'bg-[#DFE2FF] text-[#22285B]'
				: 'bg-[#C9F0DF] text-[#144331]';
</script>

{#if open}
	<div
		use:portal
		role="dialog"
		aria-modal="true"
		aria-label={title}
		data-slot="cart-drawer"
		class="fixed inset-0 flex justify-end bg-black/50 backdrop-blur-[2px]"
		style="z-index: var(--z-modal, 90);"
	>
		<button type="button" class="flex-1 cursor-default" aria-label="Close bag" onclick={close}></button>

		<aside
			class={cn(
				'hiai-popover-surface flex h-full w-full max-w-md flex-col rounded-none border-l border-border bg-background shadow-2xl',
				className,
			)}
			style="padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom);"
		>
			<div class="flex items-center justify-between border-b border-border px-5 py-4">
				<div class="flex items-center gap-2.5">
					<ShoppingBag class="h-5 w-5 text-primary" aria-hidden="true" />
					<div>
						<h2 class="text-base font-bold text-foreground">{title}</h2>
						<p class="text-[11px] font-medium text-muted-foreground tabular-nums">
							{totalCount} {totalCount === 1 ? 'item' : 'items'}
						</p>
					</div>
				</div>
				<button
					type="button"
					onclick={close}
					aria-label="Close bag"
					data-slot="cart-drawer-close"
					class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground hover:bg-muted"
				>
					<X class="h-4 w-4" aria-hidden="true" />
				</button>
			</div>

			<div class="flex-1 space-y-3 overflow-y-auto px-5 py-4">
				{#if items.length === 0}
					<div class="flex flex-col items-center justify-center gap-3 py-16 text-center">
						<div class="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
							<ShoppingBag class="h-6 w-6" aria-hidden="true" />
						</div>
						<p class="text-sm font-semibold text-foreground">Your bag is empty</p>
						<p class="max-w-xs text-xs text-muted-foreground">Add any edition or digital bundle to preview the checkout drawer.</p>
					</div>
				{:else}
					{#each items as item (item.id)}
						<div class="space-y-2.5 rounded-[var(--radius-card)] border border-border bg-card p-3.5">
							<div class="flex items-start justify-between gap-2">
								<div class="min-w-0">
									<div class="truncate text-sm font-bold text-foreground">{item.name}</div>
									{#if item.variant}
										<div class="text-xs text-muted-foreground">{item.variant}</div>
									{/if}
								</div>
								{#if onRemove}
									<button
										type="button"
										onclick={() => onRemove(item.id)}
										aria-label="Remove {item.name}"
										class="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
									>
										<Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
									</button>
								{/if}
							</div>

							{#if item.badge}
								<span class={cn('inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold', pillClass(item.badgeTone))}>
									{item.badge}
								</span>
							{/if}

							<div class="flex items-center justify-between">
								<div class="inline-flex items-center rounded-full border border-border bg-muted/40">
									<button
										type="button"
										onclick={() => onUpdateQty?.(item.id, Math.max(1, item.quantity - 1))}
										aria-label="Decrease quantity"
										class="inline-flex h-7 w-7 items-center justify-center rounded-l-full text-foreground hover:bg-muted"
									>
										<Minus class="h-3 w-3" aria-hidden="true" />
									</button>
									<span class="min-w-[24px] text-center text-xs font-bold tabular-nums text-foreground">{item.quantity}</span>
									<button
										type="button"
										onclick={() => onUpdateQty?.(item.id, item.quantity + 1)}
										aria-label="Increase quantity"
										class="inline-flex h-7 w-7 items-center justify-center rounded-r-full text-foreground hover:bg-muted"
									>
										<Plus class="h-3 w-3" aria-hidden="true" />
									</button>
								</div>
								<span class="text-sm font-extrabold tabular-nums text-foreground">
									{fmt(item.priceCents * item.quantity)}
								</span>
							</div>
						</div>
					{/each}
				{/if}
			</div>

			{#if items.length > 0}
				<div class="space-y-3 border-t border-border bg-card px-5 py-4">
					<div class="flex items-center justify-between text-sm">
						<span class="text-muted-foreground">Subtotal</span>
						<span class="text-base font-extrabold tabular-nums text-foreground">{fmt(subtotalCents)}</span>
					</div>
					<button
						type="button"
						onclick={() => onCheckout?.()}
						class="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
					>
						{checkoutLabel} · {fmt(subtotalCents)}
					</button>
				</div>
			{/if}
		</aside>
	</div>
{/if}
