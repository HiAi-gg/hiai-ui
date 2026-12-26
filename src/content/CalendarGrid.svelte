<!--
  @hiai-gg/hiai-ui/content — CalendarGrid
  Monthly scheduling/content calendar grid absorbed from HiAi-Post.
  Supports prev/next month, Today jump, date selection, and color-toned event pills.
-->
<script lang="ts">
	import { ChevronLeft, ChevronRight } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface CalendarEvent {
		id: string;
		date: string; // YYYY-MM-DD
		title: string;
		time?: string;
		tone?: 'primary' | 'success' | 'warning' | 'destructive';
	}

	const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
	const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;

	interface Props {
		year?: number;
		month?: number; // 0-indexed (0 = Jan)
		selectedDate?: string;
		events?: ReadonlyArray<CalendarEvent>;
		onSelectDate?: (date: string) => void;
		onSelectEvent?: (event: CalendarEvent) => void;
		class?: string;
	}

	const now = new Date();
	const fmtDate = (y: number, m: number, d: number) =>
		`${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
	const todayStr = fmtDate(now.getFullYear(), now.getMonth(), now.getDate());

	let {
		year = $bindable(now.getFullYear()),
		month = $bindable(now.getMonth()),
		selectedDate = $bindable(todayStr),
		events = [],
		onSelectDate,
		onSelectEvent,
		class: className = '',
	}: Props = $props();

	const cells = $derived.by(() => {
		const first = new Date(year, month, 1);
		const startOffset = (first.getDay() + 6) % 7; // Monday start
		const daysInMonth = new Date(year, month + 1, 0).getDate();
		const list: Array<{ day: number | null; dateStr: string; events: CalendarEvent[] }> = [];
		for (let i = 0; i < startOffset; i++) {
			list.push({ day: null, dateStr: `pad-s-${i}`, events: [] });
		}
		for (let d = 1; d <= daysInMonth; d++) {
			const ds = fmtDate(year, month, d);
			list.push({ day: d, dateStr: ds, events: events.filter((e) => e.date === ds) });
		}
		while (list.length % 7 !== 0) {
			list.push({ day: null, dateStr: `pad-e-${list.length}`, events: [] });
		}
		return list;
	});

	function stepMonth(delta: number) {
		const d = new Date(year, month + delta, 1);
		year = d.getFullYear();
		month = d.getMonth();
	}

	function goToday() {
		year = now.getFullYear();
		month = now.getMonth();
		selectedDate = todayStr;
		onSelectDate?.(todayStr);
	}

	const toneClasses = (tone?: CalendarEvent['tone']) => {
		if (tone === 'success') return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
		if (tone === 'warning') return 'bg-amber-500/15 text-amber-700 dark:text-amber-300';
		if (tone === 'destructive') return 'bg-destructive/15 text-destructive';
		return 'bg-primary/15 text-primary';
	};
</script>

<div class={cn('hiai-surface overflow-hidden', className)} data-slot="calendar-grid">
	<div class="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
		<h3 class="text-sm font-bold text-foreground sm:text-base" data-slot="calendar-heading">
			{MONTHS[month]} {year}
		</h3>
		<div class="flex items-center gap-1">
			<button
				type="button"
				onclick={goToday}
				class="min-h-[30px] rounded-[var(--radius-control)] border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:border-primary"
			>Today</button>
			<button
				type="button"
				onclick={() => stepMonth(-1)}
				aria-label="Previous month"
				data-slot="calendar-prev"
				class="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border border-border bg-card text-foreground hover:border-primary"
			>
				<ChevronLeft class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
			</button>
			<button
				type="button"
				onclick={() => stepMonth(1)}
				aria-label="Next month"
				data-slot="calendar-next"
				class="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border border-border bg-card text-foreground hover:border-primary"
			>
				<ChevronRight class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
			</button>
		</div>
	</div>

	<div class="grid grid-cols-7 border-b border-border bg-muted/40 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
		{#each WEEKDAYS as wd (wd)}
			<div class="py-2">{wd}</div>
		{/each}
	</div>

	<div class="grid grid-cols-7 divide-x divide-y divide-border">
		{#each cells as cell (cell.dateStr)}
			{#if cell.day === null}
				<div class="min-h-[68px] bg-muted/20 p-1.5 sm:min-h-[80px]"></div>
			{:else}
				{@const isToday = cell.dateStr === todayStr}
				{@const isSelected = cell.dateStr === selectedDate}
				<div
					class={cn(
						'flex min-h-[68px] flex-col gap-1 p-1.5 transition-colors sm:min-h-[80px]',
						isSelected ? 'bg-accent/45' : 'bg-card hover:bg-muted/35',
					)}
				>
					<button
						type="button"
						onclick={() => {
							selectedDate = cell.dateStr;
							onSelectDate?.(cell.dateStr);
						}}
						aria-pressed={isSelected}
						aria-label={cell.dateStr}
						class={cn(
							'inline-flex h-6 w-6 items-center justify-center self-end rounded-full text-[11px] font-semibold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
							isToday
								? 'bg-primary text-primary-foreground'
								: isSelected
									? 'border border-primary text-foreground'
									: 'text-foreground',
						)}
					>{cell.day}</button>
					<div class="flex flex-col gap-0.5">
						{#each cell.events.slice(0, 2) as ev (ev.id)}
							<button
								type="button"
								onclick={() => onSelectEvent?.(ev)}
								class={cn('truncate rounded px-1.5 py-0.5 text-left text-[10px] font-semibold', toneClasses(ev.tone))}
							>
								{#if ev.time}<span class="mr-1 opacity-75">{ev.time}</span>{/if}{ev.title}
							</button>
						{/each}
						{#if cell.events.length > 2}
							<span class="px-1 text-[9px] text-muted-foreground">+{cell.events.length - 2} more</span>
						{/if}
					</div>
				</div>
			{/if}
		{/each}
	</div>
</div>
