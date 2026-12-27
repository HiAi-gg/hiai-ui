<!--
  @hiai-gg/hiai-ui — ThemeCustomizer
  4-axis switcher: Mode × Style × Palette × Font × Emoji Pack.
  - On Mobile (<640px): renders inside a clean BottomSheet (never clipped by bottom bars).
  - On Tablet/Desktop (>=640px): renders as an accessible w-[390px] floating dialog popover
    sitting cleanly above CompareTray/FloatingDock (z-index: var(--z-popover, 80)).
  - Always dismisses on Escape or outside pointerdown.
-->
<script lang="ts">
	import { SlidersHorizontal, Sun, Moon, Monitor, Check, X } from 'lucide-svelte';
	import { getThemeContext } from './theme.svelte.js';
	import {
		THEME_STYLES,
		CORE_PALETTES,
		EXTENDED_PALETTES,
		type ThemeStyleId,
		type EditorialDensity,
		type ScrollbarStyle,
	} from './palettes.js';
	import { FONT_PRESETS, type FontPresetId } from '../lib/fonts.js';
	import { BUILTIN_EMOJI_PACK_META } from '../emoji/packs/meta.js';
	import BottomSheet from '../mobile/BottomSheet.svelte';
	import { portal } from '../lib/portal.js';
	import { cn } from '../lib/utils.js';

	interface Props {
		includeExtendedPalettes?: boolean;
		showFonts?: boolean;
		showStyles?: boolean;
		class?: string;
		triggerLabel?: string;
	}

	let {
		includeExtendedPalettes = false,
		showFonts = true,
		showStyles = true,
		class: className = '',
		triggerLabel = 'Customize theme',
	}: Props = $props();

	const ctx = getThemeContext();
	let open = $state(false);
	let isMobile = $state(false);
	let rootEl = $state<HTMLDivElement | null>(null);
	let panelEl = $state<HTMLDivElement | null>(null);

	const palettes = $derived(
		includeExtendedPalettes ? [...CORE_PALETTES, ...EXTENDED_PALETTES] : CORE_PALETTES,
	);

	$effect(() => {
		if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
		const mql = window.matchMedia('(max-width: 639px)');
		const sync = () => { isMobile = mql.matches; };
		sync();
		mql.addEventListener?.('change', sync);
		return () => mql.removeEventListener?.('change', sync);
	});

	$effect(() => {
		if (!open || isMobile || typeof window === 'undefined') return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				open = false;
			}
		};
		const onPointerDown = (e: PointerEvent) => {
			const target = e.target;
			if (!(target instanceof Node)) return;
			if (rootEl?.contains(target) || panelEl?.contains(target)) return;
			open = false;
		};
		window.addEventListener('keydown', onKey);
		document.addEventListener('pointerdown', onPointerDown, true);
		return () => {
			window.removeEventListener('keydown', onKey);
			document.removeEventListener('pointerdown', onPointerDown, true);
		};
	});
</script>

{#snippet controlsBody()}
	{#if !ctx}
		<p class="text-sm text-muted-foreground">
			Wrap your app in <code>&lt;ThemeProvider&gt;</code> to enable live customization.
		</p>
	{:else}
		<div class="space-y-4">
			<!-- Mode -->
			<div>
				<div class="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
					Mode
				</div>
				<div class="grid grid-cols-3 gap-1.5">
					{#each [
						{ id: 'light', label: 'Light', Icon: Sun },
						{ id: 'dark', label: 'Dark', Icon: Moon },
						{ id: 'system', label: 'System', Icon: Monitor },
					] as opt (opt.id)}
						<button
							type="button"
							aria-pressed={ctx.mode === opt.id}
							onclick={(e) => ctx.setMode(opt.id as 'light' | 'dark' | 'system', e)}
							class={cn(
								'inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 py-1.5 text-xs font-medium transition-colors',
								ctx.mode === opt.id
									? 'border-primary bg-primary text-primary-foreground'
									: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-accent',
							)}
						>
							<opt.Icon class="h-3.5 w-3.5" aria-hidden="true" />
							{opt.label}
						</button>
					{/each}
				</div>
			</div>

			<!-- Style -->
			{#if showStyles}
				<div>
					<div class="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
						Surface Style
					</div>
					<div class="grid grid-cols-2 gap-1.5">
						{#each THEME_STYLES as st (st.id)}
							<button
								type="button"
								aria-pressed={ctx.style === st.id}
								onclick={() => ctx.setStyle(st.id as ThemeStyleId)}
								class={cn(
									'flex items-center justify-between rounded-[var(--radius-control)] border px-2.5 py-1.5 text-left text-xs font-medium transition-colors',
									ctx.style === st.id
										? 'border-primary bg-accent text-accent-foreground'
										: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-muted',
								)}
							>
								<span>{st.label}</span>
								{#if ctx.style === st.id}
									<Check class="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
								{/if}
							</button>
						{/each}
					</div>
					{#if ctx.style === 'editorial'}
						<div class="mt-2 flex flex-wrap items-center gap-1.5">
							<span class="text-[11px] text-muted-foreground">Density:</span>
							{#each ['default', 'pop', 'broadcast'] as d (d)}
								<button
									type="button"
									aria-pressed={ctx.density === d}
									onclick={() => ctx.setDensity(d as EditorialDensity)}
									class={cn(
										'rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize',
										ctx.density === d
											? 'border-primary bg-primary text-primary-foreground'
											: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-muted',
									)}
								>{d}</button>
							{/each}
						</div>
					{/if}
				</div>
			{/if}

			<!-- Palette -->
			<div>
				<div class="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
					Palette ({palettes.length})
				</div>
				<div class="grid grid-cols-2 gap-1.5">
					{#each palettes as pal (pal.id)}
						{@const swatch = ctx.resolvedMode === 'dark' ? pal.dark : pal.light}
						<button
							type="button"
							aria-pressed={ctx.palette === pal.id}
							onclick={() => ctx.setPalette(pal.id)}
							class={cn(
								'flex items-center gap-2 rounded-[var(--radius-control)] border px-2.5 py-1.5 text-left text-xs transition-colors',
								ctx.palette === pal.id
									? 'border-primary bg-accent font-semibold text-accent-foreground'
									: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-muted',
							)}
						>
							<span
								class="inline-flex h-4 w-4 shrink-0 overflow-hidden rounded-full border border-black/15"
								style="background: linear-gradient(135deg, {swatch.primary} 50%, {swatch.background} 50%);"
								aria-hidden="true"
							></span>
							<span class="leading-tight">{pal.label}</span>
						</button>
					{/each}
				</div>
			</div>

			<!-- Font -->
			{#if showFonts}
				<div>
					<div class="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
						Typography (10 World Scripts)
					</div>
					<div class="grid grid-cols-2 gap-1.5">
						{#each FONT_PRESETS as f (f.id)}
							<button
								type="button"
								aria-pressed={ctx.font === f.id}
								onclick={() => ctx.setFont(f.id as FontPresetId)}
								class={cn(
									'flex items-center justify-between gap-1 rounded-[var(--radius-control)] border px-2.5 py-1.5 text-left text-xs transition-colors',
									ctx.font === f.id
										? 'border-primary bg-accent font-semibold text-accent-foreground'
										: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-muted',
								)}
							>
								<span class="leading-tight">{f.label}</span>
								{#if f.nativeCyrillic}
									<span class="shrink-0 text-[9px] text-muted-foreground" title="Native EN/PT/RU">★</span>
								{/if}
							</button>
						{/each}
					</div>
				</div>
			{/if}

			<!-- Scrollbar -->
			<div>
				<div class="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
					Scrollbar Style
				</div>
				<div class="grid grid-cols-5 gap-1">
					{#each [
						{ id: 'thin', label: 'Thin' },
						{ id: 'default', label: 'Auto' },
						{ id: 'bold', label: 'Bold' },
						{ id: 'accent', label: 'Neon' },
						{ id: 'hidden', label: 'Hide' },
					] as sb (sb.id)}
						<button
							type="button"
							aria-pressed={ctx.scrollbar === sb.id}
							onclick={() => ctx.setScrollbar(sb.id as ScrollbarStyle)}
							class={cn(
								'rounded-[var(--radius-control)] border px-1.5 py-1.5 text-[11px] font-medium transition-colors',
								ctx.scrollbar === sb.id
									? 'border-primary bg-primary text-primary-foreground'
									: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-muted',
							)}
						>{sb.label}</button>
					{/each}
				</div>
			</div>

			<div class="mb-2 rounded-[var(--radius-control)] border border-border bg-muted/40 px-2.5 py-1.5 text-[11px] text-muted-foreground">
				Scrollable preview — try Thin, Auto, Bold, Neon or Hide above.
			</div>
			<div class="h-14 overflow-y-auto rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)] p-2 text-[11px] leading-relaxed text-muted-foreground" data-slot="scrollbar-preview">
				<div>• <code>--scrollbar-size</code> controls width/height in WebKit &amp; Chromium.</div>
				<div>• <code>--scrollbar-thumb</code> adapts to your active palette &amp; mode.</div>
				<div>• <code>--scrollbar-radius</code> matches rounded vs brutal surfaces.</div>
				<div>• <code>--scrollbar-track</code> highlights the rail in Neon Accent mode.</div>
				<div>• <code>Hide</code> suppresses scrollbars cleanly while keeping scroll working.</div>
			</div>
			<!-- Emoji Pack -->
			<div>
				<div class="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
					Emoji Pack
				</div>
				<div class="grid grid-cols-2 gap-1.5">
					{#each [{ id: 'native', label: 'System' }, ...BUILTIN_EMOJI_PACK_META.map((p) => ({ id: p.id, label: p.label }))] as ep (ep.id)}
						<button
							type="button"
							aria-pressed={ctx.emojiSet === ep.id}
							onclick={() => ctx.setEmojiSet(ep.id)}
							class={cn(
								'flex items-center justify-between rounded-[var(--radius-control)] border px-2.5 py-1.5 text-left text-xs transition-colors',
								ctx.emojiSet === ep.id
									? 'border-primary bg-accent font-semibold text-accent-foreground'
									: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-muted',
							)}
						>
							<span class="leading-tight">{ep.label}</span>
							{#if ctx.emojiSet === ep.id}
								<Check class="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
							{/if}
						</button>
					{/each}
				</div>
			</div>
		</div>
	{/if}
{/snippet}

<div bind:this={rootEl} class="relative inline-flex">
	<button
		type="button"
		onclick={() => (open = !open)}
		aria-label={triggerLabel}
		aria-haspopup="dialog"
		aria-expanded={open}
		data-slot="theme-customizer-trigger"
		class={cn(
			'inline-flex h-9 items-center gap-2 rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)] px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
			className,
		)}
	>
		<SlidersHorizontal class="h-4 w-4" aria-hidden="true" />
		<span class="hidden sm:inline">Theme</span>
	</button>

	{#if open && !isMobile}
		<div
			bind:this={panelEl}
			use:portal
			role="dialog"
			aria-label={triggerLabel}
			data-slot="popover-content"
			class="hiai-popover-surface fixed right-4 top-16 flex w-[400px] max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-5.5rem)] flex-col overflow-hidden text-popover-foreground"
			style="z-index: var(--z-popover, 80);"
		>
			<div class="flex shrink-0 items-center justify-between border-b border-[var(--surface-border)] px-4 py-3">
				<span class="text-sm font-semibold text-foreground">Customize Theme</span>
				<button
					type="button"
					onclick={() => (open = false)}
					aria-label="Close theme customizer"
					class="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
				>
					<X class="h-4 w-4" aria-hidden="true" />
				</button>
			</div>
			<div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3.5">
				{@render controlsBody()}
			</div>
		</div>
	{/if}
</div>

{#if isMobile}
	<BottomSheet bind:open title="Customize Theme">
		{@render controlsBody()}
	</BottomSheet>
{/if}
