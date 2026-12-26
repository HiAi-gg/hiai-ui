<!--
  @hiai-gg/hiai-ui/chrome — KeyboardShortcutsModal
  Portaled, focus-trapped reference modal listing keyboard shortcuts and touch gestures.
  Dismisses via Escape, backdrop click, or explicit × button.
-->
<script lang="ts">
	import { Keyboard, Smartphone, X } from 'lucide-svelte';
	import { portal } from '../lib/portal.js';
	import { focusTrap } from '../lib/interactions/keyboard.js';
	import { cn } from '../lib/utils.js';

	export interface ShortcutEntry {
		keys: ReadonlyArray<string>;
		description: string;
	}

	export interface ShortcutGroup {
		title: string;
		icon?: 'keyboard' | 'touch';
		items: ReadonlyArray<ShortcutEntry>;
	}

	interface Props {
		open?: boolean;
		groups: ReadonlyArray<ShortcutGroup>;
		title?: string;
		subtitle?: string;
		onClose?: () => void;
		class?: string;
	}

	let {
		open = $bindable(false),
		groups,
		title = 'Keyboard & Touch Shortcuts',
		subtitle = 'Navigate workspaces, carousels, drawers, and media players without leaving the keyboard or thumb zone.',
		onClose,
		class: className = '',
	}: Props = $props();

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
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		window.addEventListener('keydown', onKey);
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener('keydown', onKey);
		};
	});
</script>

{#if open}
	<div
		use:portal
		role="dialog"
		aria-modal="true"
		aria-label={title}
		data-slot="keyboard-shortcuts-modal"
		class="fixed inset-0 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[3px] sm:p-4"
		style="z-index: var(--z-modal, 90);"
	>
		<button
			type="button"
			class="fixed inset-0 cursor-default"
			aria-label="Close shortcuts dialog"
			onclick={close}
		></button>

		<div
			use:focusTrap={{ enabled: true, restoreFocus: true }}
			class={cn(
				'hiai-popover-surface relative z-10 flex max-h-[85dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[var(--radius-panel)]',
				className,
			)}
		>
			<div class="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
				<div class="space-y-0.5">
					<h2 class="flex items-center gap-2 text-base font-bold text-foreground sm:text-lg">
						<Keyboard class="h-4 w-4 text-primary" aria-hidden="true" />
						<span>{title}</span>
					</h2>
					{#if subtitle}
						<p class="text-xs text-muted-foreground">{subtitle}</p>
					{/if}
				</div>
				<button
					type="button"
					onclick={close}
					aria-label="Close"
					data-slot="shortcuts-close"
					class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<X class="h-4 w-4" aria-hidden="true" />
				</button>
			</div>

			<div class="grid flex-1 gap-5 overflow-y-auto overscroll-contain p-5 sm:grid-cols-2">
				{#each groups as group (group.title)}
					<div class="space-y-2.5">
						<h3 class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
							{#if group.icon === 'touch'}
								<Smartphone class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
							{:else}
								<Keyboard class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
							{/if}
							<span>{group.title}</span>
						</h3>
						<ul class="space-y-1.5">
							{#each group.items as item (item.description)}
								<li class="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border/70 bg-muted/35 px-3 py-2 text-xs">
									<span class="text-foreground">{item.description}</span>
									<span class="flex shrink-0 items-center gap-1">
										{#each item.keys as k, idx (idx)}
											{#if idx > 0}
												<span class="text-[10px] text-muted-foreground">+</span>
											{/if}
											<kbd class="inline-flex min-w-[22px] items-center justify-center rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground shadow-xs">
												{k}
											</kbd>
										{/each}
									</span>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>

			<div class="flex items-center justify-between border-t border-border bg-muted/30 px-5 py-2.5 text-[11px] text-muted-foreground">
				<span>Press <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">Esc</kbd> to close</span>
				<span>Touch targets ≥ 44px on mobile</span>
			</div>
		</div>
	</div>
{/if}
