<!--
  @hiai-gg/hiai-ui — DateRangePicker
  Portaled theme-token date range selector with hover range preview,
  quick presets, clear button, and keyboard Escape dismissal.
-->
<script lang="ts">
	import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-svelte';
	import { portal } from '../lib/portal.js';
	import { cn } from '../lib/utils.js';

	let {
		start = $bindable(''),
		end = $bindable(''),
		onchange,
		placeholder = 'Select date range',
		ariaLabel = 'Select date range',
		class: className = '',
	}: {
		start?: string;
		end?: string;
		onchange?: (range: { start: string; end: string }) => void;
		placeholder?: string;
		ariaLabel?: string;
		class?: string;
	} = $props();

	let open = $state(false);
	let hoverDate = $state('');
	let triggerEl = $state<HTMLButtonElement | null>(null);
	let popoverEl = $state<HTMLDivElement | null>(null);
	let pos = $state<{ top: number; left: number }>({ top: 0, left: 0 });

	const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
	const MONTHS = [
		'January', 'February', 'March', 'April', 'May', 'June',
		'July', 'August', 'September', 'October', 'November', 'December',
	];

	const today = new Date();
	let viewYear = $state(today.getFullYear());
	let viewMonth = $state(today.getMonth());

	function pad(n: number): string {
		return String(n).padStart(2, '0');
	}
	function toIso(y: number, m: number, d: number): string {
		return `${y}-${pad(m + 1)}-${pad(d)}`;
	}
	function updatePosition() {
		if (!triggerEl || typeof window === 'undefined') return;
		const r = triggerEl.getBoundingClientRect();
		const popW = 288;
		const popH = 340;
		let top = r.bottom + 6;
		if (top + popH > window.innerHeight - 12 && r.top > popH + 12) {
			top = r.top - popH - 6;
		}
		pos = { top, left: Math.max(12, Math.min(r.left, window.innerWidth - popW - 12)) };
	}

	const days = $derived.by(() => {
		const first = new Date(viewYear, viewMonth, 1).getDay();
		const offset = (first + 6) % 7;
		const count = new Date(viewYear, viewMonth + 1, 0).getDate();
		const out: Array<string | null> = Array.from({ length: offset }, () => null);
		for (let d = 1; d <= count; d++) out.push(toIso(viewYear, viewMonth, d));
		return out;
	});

	function selectDay(iso: string) {
		if (!start || (start && end)) {
			start = iso;
			end = '';
		} else if (iso < start) {
			end = start;
			start = iso;
			onchange?.({ start, end });
			open = false;
		} else {
			end = iso;
			onchange?.({ start, end });
			open = false;
		}
	}

	function inRange(iso: string): boolean {
		const effectiveEnd = end || hoverDate;
		if (!start || !effectiveEnd) return false;
		const a = start <= effectiveEnd ? start : effectiveEnd;
		const b = start <= effectiveEnd ? effectiveEnd : start;
		return iso > a && iso < b;
	}

	function preset(daysAhead: number, lengthDays: number) {
		const s = new Date(today.getFullYear(), today.getMonth(), today.getDate() + daysAhead);
		const e = new Date(today.getFullYear(), today.getMonth(), today.getDate() + daysAhead + lengthDays);
		start = toIso(s.getFullYear(), s.getMonth(), s.getDate());
		end = toIso(e.getFullYear(), e.getMonth(), e.getDate());
		onchange?.({ start, end });
		open = false;
	}

	function clearRange() {
		start = '';
		end = '';
		onchange?.({ start: '', end: '' });
	}

	$effect(() => {
		if (!open || typeof window === 'undefined') return;
		updatePosition();
		const onDocPointer = (e: PointerEvent) => {
			const t = e.target as Node;
			if (triggerEl?.contains(t) || popoverEl?.contains(t)) return;
			open = false;
		};
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') open = false;
		};
		document.addEventListener('pointerdown', onDocPointer, true);
		window.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('pointerdown', onDocPointer, true);
			window.removeEventListener('keydown', onKey);
		};
	});

	const labelText = $derived(
		start && end ? `${start} → ${end}` : start ? `${start} → …` : placeholder,
	);
</script>

<div class={cn('relative inline-block w-full', className)} data-slot="date-range-picker">
	<div class="flex items-center gap-1">
		<button
			bind:this={triggerEl}
			type="button"
			aria-label={ariaLabel}
			aria-haspopup="dialog"
			aria-expanded={open}
			onclick={() => (open = !open)}
			class="inline-flex h-9 flex-1 items-center gap-2 rounded-[var(--radius-control)] border border-input bg-background px-3 text-left text-xs text-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
		>
			<Calendar class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
			<span class={start ? 'font-mono tabular-nums' : 'text-muted-foreground'}>{labelText}</span>
		</button>
		{#if start || end}
			<button
				type="button"
				onclick={clearRange}
				aria-label="Clear date range"
				class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border bg-card text-muted-foreground hover:text-foreground"
			>
				<X class="size-3.5" aria-hidden="true" />
			</button>
		{/if}
	</div>

	{#if open}
		<div
			bind:this={popoverEl}
			use:portal
			role="dialog"
			aria-label={ariaLabel}
			data-slot="date-range-popover"
			class="hiai-popover-surface fixed w-[288px] overflow-hidden rounded-[var(--radius-card)] bg-popover p-3 text-popover-foreground shadow-xl"
			style="z-index: var(--z-modal-popover, 110); top: {pos.top}px; left: {pos.left}px;"
		>
			<div class="mb-2 flex items-center justify-between">
				<button
					type="button"
					onclick={() => { if (viewMonth === 0) { viewMonth = 11; viewYear -= 1; } else viewMonth -= 1; }}
					aria-label="Previous month"
					class="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-accent"
				>
					<ChevronLeft class="size-4" aria-hidden="true" />
				</button>
				<span class="text-xs font-semibold text-foreground">{MONTHS[viewMonth]} {viewYear}</span>
				<button
					type="button"
					onclick={() => { if (viewMonth === 11) { viewMonth = 0; viewYear += 1; } else viewMonth += 1; }}
					aria-label="Next month"
					class="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-accent"
				>
					<ChevronRight class="size-4" aria-hidden="true" />
				</button>
			</div>

			<div class="grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-muted-foreground">
				{#each WEEKDAYS as wd (wd)}<span class="py-1">{wd}</span>{/each}
			</div>
			<div role="grid" tabindex="-1" class="grid grid-cols-7 gap-0.5" onpointerleave={() => (hoverDate = '')}>
				{#each days as iso, i (i)}
					{#if iso === null}
						<span class="aspect-square"></span>
					{:else}
						{@const isEdge = iso === start || iso === end}
						{@const mid = inRange(iso)}
						<button
							type="button"
							onclick={() => selectDay(iso)}
							onpointerenter={() => (hoverDate = iso)}
							class={cn(
								'inline-flex aspect-square items-center justify-center rounded-[var(--radius-control)] text-xs font-medium tabular-nums transition-colors',
								isEdge
									? 'bg-primary font-bold text-primary-foreground'
									: mid
										? 'bg-accent text-accent-foreground'
										: 'text-foreground hover:bg-muted',
							)}
						>
							{Number(iso.slice(8))}
						</button>
					{/if}
				{/each}
			</div>

			<div class="mt-2.5 flex flex-wrap gap-1 border-t border-border pt-2">
				<button type="button" onclick={() => preset(0, 7)} class="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium hover:border-primary hover:text-primary">Next 7d</button>
				<button type="button" onclick={() => preset(14, 5)} class="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium hover:border-primary hover:text-primary">5d in 2w</button>
				<button type="button" onclick={() => preset(30, 7)} class="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium hover:border-primary hover:text-primary">7d in 1m</button>
			</div>
		</div>
	{/if}
</div>
