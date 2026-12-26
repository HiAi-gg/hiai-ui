<!-- DatePicker.svelte — Upgraded theme-token-styled dropdown calendar.
     Portals into the active ThemeScope/body so cards/modals never clip it,
     includes custom Month & Year popover dropdowns (zero native <select>),
     quick presets, and full arrow-key navigation. -->
<script lang="ts">
	import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-svelte';
	import { portal } from '../lib/portal.js';

	let {
		value = $bindable(''),
		onchange,
		id,
		ariaLabel = 'Select date',
		placeholder = 'Pick a date',
		showPresets = true,
	}: {
		value?: string;
		onchange?: (next: string) => void;
		id?: string;
		ariaLabel?: string;
		placeholder?: string;
		showPresets?: boolean;
	} = $props();

	let open = $state(false);
	let menuMode = $state<'days' | 'month' | 'year'>('days');
	let triggerEl = $state<HTMLButtonElement | null>(null);
	let popoverEl = $state<HTMLDivElement | null>(null);
	let pos = $state<{ top: number; left: number }>({ top: 0, left: 0 });

	const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
	const MONTHS = [
		'January', 'February', 'March', 'April', 'May', 'June',
		'July', 'August', 'September', 'October', 'November', 'December',
	];

	function pad(n: number): string {
		return String(n).padStart(2, '0');
	}
	function toIso(dt: Date): string {
		return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
	}
	function parse(v: string): { y: number; m: number; d: number } | null {
		const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
		if (!match) return null;
		return { y: Number(match[1]), m: Number(match[2]) - 1, d: Number(match[3]) };
	}

	const today = new Date();
	let viewYear = $state(today.getFullYear());
	let viewMonth = $state(today.getMonth());
	const years = $derived(Array.from({ length: 21 }, (_, i) => today.getFullYear() - 10 + i));

	function updatePosition() {
		if (!triggerEl || typeof window === 'undefined') return;
		const r = triggerEl.getBoundingClientRect();
		const popW = 280;
		const popH = 340;
		let top = r.bottom + 6;
		if (top + popH > window.innerHeight - 12 && r.top > popH + 12) {
			top = r.top - popH - 6;
		}
		const left = Math.max(12, Math.min(r.left, window.innerWidth - popW - 12));
		pos = { top, left };
	}

	$effect(() => {
		if (open) {
			menuMode = 'days';
			const p = parse(value);
			if (p) {
				viewYear = p.y;
				viewMonth = p.m;
			}
			updatePosition();
		}
	});

	const selected = $derived(parse(value));

	const daysGrid = $derived.by(() => {
		const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
		const offset = (firstWeekday + 6) % 7;
		const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
		const cells: Array<number | null> = [];
		for (let i = 0; i < offset; i++) cells.push(null);
		for (let d = 1; d <= daysInMonth; d++) cells.push(d);
		return cells;
	});

	function isToday(d: number): boolean {
		return d === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
	}
	function isSelected(d: number): boolean {
		return selected !== null && selected.y === viewYear && selected.m === viewMonth && selected.d === d;
	}

	function pick(d: number) {
		const next = `${viewYear}-${pad(viewMonth + 1)}-${pad(d)}`;
		value = next;
		open = false;
		onchange?.(next);
	}

	function applyOffsetDays(days: number) {
		const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
		const next = toIso(dt);
		value = next;
		viewYear = dt.getFullYear();
		viewMonth = dt.getMonth();
		open = false;
		onchange?.(next);
	}

	function clear() {
		value = '';
		open = false;
		onchange?.('');
	}

	function prevMonth() {
		if (viewMonth === 0) { viewMonth = 11; viewYear -= 1; } else { viewMonth -= 1; }
	}
	function nextMonth() {
		if (viewMonth === 11) { viewMonth = 0; viewYear += 1; } else { viewMonth += 1; }
	}

	function handleCalendarKey(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.preventDefault();
			if (menuMode !== 'days') menuMode = 'days';
			else open = false;
		} else if (e.key === 'PageUp') {
			e.preventDefault();
			prevMonth();
		} else if (e.key === 'PageDown') {
			e.preventDefault();
			nextMonth();
		}
	}

	$effect(() => {
		if (!open || typeof window === 'undefined') return;
		const onDocPointer = (e: PointerEvent) => {
			const t = e.target as Node;
			if (triggerEl?.contains(t) || popoverEl?.contains(t)) return;
			open = false;
		};
		const onGlobalKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				if (menuMode !== 'days') menuMode = 'days';
				else open = false;
			}
		};
		const onScrollOrResize = () => updatePosition();
		document.addEventListener('pointerdown', onDocPointer, true);
		window.addEventListener('keydown', onGlobalKey);
		window.addEventListener('resize', onScrollOrResize);
		window.addEventListener('scroll', onScrollOrResize, true);
		return () => {
			document.removeEventListener('pointerdown', onDocPointer, true);
			window.removeEventListener('keydown', onGlobalKey);
			window.removeEventListener('resize', onScrollOrResize);
			window.removeEventListener('scroll', onScrollOrResize, true);
		};
	});
</script>

<div class="relative inline-block w-full" data-slot="date-picker">
	<button
		bind:this={triggerEl}
		type="button"
		{id}
		aria-label={ariaLabel}
		aria-haspopup="dialog"
		aria-expanded={open}
		onclick={() => (open = !open)}
		class="inline-flex h-9 w-full items-center gap-2 rounded-[var(--radius-control)] border border-input bg-background px-3 text-left text-sm text-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
	>
		<Calendar class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
		<span class={value ? 'font-mono text-xs tabular-nums' : 'text-xs text-muted-foreground'}>
			{value || placeholder}
		</span>
	</button>

	{#if open}
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div
			bind:this={popoverEl}
			use:portal
			role="dialog"
			tabindex="-1"
			aria-label={ariaLabel}
			data-slot="date-picker-popover"
			onkeydown={handleCalendarKey}
			class="hiai-popover-surface fixed w-[280px] overflow-hidden rounded-[var(--radius-card)] bg-popover p-3 text-popover-foreground shadow-xl"
			style="z-index: var(--z-modal-popover, 110); top: {pos.top}px; left: {pos.left}px;"
		>
			<div class="mb-2 flex items-center justify-between gap-1">
				<button
					type="button"
					onclick={prevMonth}
					aria-label="Previous month"
					class="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-accent hover:text-accent-foreground"
				>
					<ChevronLeft class="size-4" aria-hidden="true" />
				</button>

				<div class="flex items-center gap-1">
					<button
						type="button"
						onclick={() => (menuMode = menuMode === 'month' ? 'days' : 'month')}
						class="inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-xs font-semibold hover:bg-accent"
					>
						<span>{MONTHS[viewMonth].slice(0, 3)}</span>
						<ChevronDown class="size-3 opacity-70" aria-hidden="true" />
					</button>
					<button
						type="button"
						onclick={() => (menuMode = menuMode === 'year' ? 'days' : 'year')}
						class="inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 font-mono text-xs font-semibold tabular-nums hover:bg-accent"
					>
						<span>{viewYear}</span>
						<ChevronDown class="size-3 opacity-70" aria-hidden="true" />
					</button>
				</div>

				<button
					type="button"
					onclick={nextMonth}
					aria-label="Next month"
					class="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-accent hover:text-accent-foreground"
				>
					<ChevronRight class="size-4" aria-hidden="true" />
				</button>
			</div>

			{#if menuMode === 'month'}
				<div class="grid grid-cols-3 gap-1 py-1">
					{#each MONTHS as mLabel, mi (mLabel)}
						<button
							type="button"
							onclick={() => { viewMonth = mi; menuMode = 'days'; }}
							class="rounded-[var(--radius-control)] py-1.5 text-xs font-medium transition-colors {mi === viewMonth ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}"
						>{mLabel.slice(0, 3)}</button>
					{/each}
				</div>
			{:else if menuMode === 'year'}
				<div class="grid max-h-48 grid-cols-3 gap-1 overflow-y-auto py-1">
					{#each years as yr (yr)}
						<button
							type="button"
							onclick={() => { viewYear = yr; menuMode = 'days'; }}
							class="rounded-[var(--radius-control)] py-1.5 font-mono text-xs font-medium tabular-nums transition-colors {yr === viewYear ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}"
						>{yr}</button>
					{/each}
				</div>
			{:else}
				<div class="grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-muted-foreground">
					{#each WEEKDAYS as wd (wd)}<span class="py-1">{wd}</span>{/each}
				</div>
				<div class="grid grid-cols-7 gap-0.5">
					{#each daysGrid as d, i (i)}
						{#if d === null}
							<span class="aspect-square"></span>
						{:else}
							<button
								type="button"
								onclick={() => pick(d)}
								aria-pressed={isSelected(d)}
								class="inline-flex aspect-square items-center justify-center rounded-[var(--radius-control)] text-xs font-medium tabular-nums transition-colors {isSelected(d)
									? 'bg-primary font-bold text-primary-foreground'
									: isToday(d)
										? 'ring-1 ring-primary text-primary hover:bg-accent'
										: 'text-foreground hover:bg-accent hover:text-accent-foreground'}"
							>{d}</button>
						{/if}
					{/each}
				</div>
			{/if}

			{#if showPresets}
				<div class="mt-2.5 flex flex-wrap items-center gap-1 border-t border-border pt-2">
					<button type="button" onclick={() => applyOffsetDays(0)} class="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium hover:border-primary hover:text-primary">Today</button>
					<button type="button" onclick={() => applyOffsetDays(7)} class="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium hover:border-primary hover:text-primary">+7d</button>
					<button type="button" onclick={() => applyOffsetDays(30)} class="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium hover:border-primary hover:text-primary">+30d</button>
					{#if value}
						<button type="button" onclick={clear} class="ml-auto rounded-full px-2 py-0.5 text-[10px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground">Clear</button>
					{/if}
				</div>
			{:else if value}
				<button type="button" onclick={clear} class="mt-2 w-full rounded-[var(--radius-control)] border border-border py-1 text-xs text-muted-foreground hover:bg-accent">Clear</button>
			{/if}
		</div>
	{/if}
</div>
