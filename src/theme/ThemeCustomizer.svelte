<!--
  @hiai-gg/hiai-ui — ThemeCustomizer (Bits UI Popover)
  Interactive 4-axis switcher: Mode × Style × Palette × Font.
  Uses Bits UI Popover for full keyboard navigation, Escape, outside click dismissal, and portal rendering.
-->
<script lang="ts">
	import { Popover } from 'bits-ui';
	import { SlidersHorizontal, Sun, Moon, Monitor, Check } from 'lucide-svelte';
	import { getThemeContext } from './theme.svelte.js';
	import {
		THEME_STYLES,
		CORE_PALETTES,
		EXTENDED_PALETTES,
		type ThemeStyleId,
		type EditorialDensity,
	} from './palettes.js';
	import { FONT_PRESETS, type FontPresetId } from '../lib/fonts.js';
	import { BUILTIN_EMOJI_PACKS } from '../emoji/packs/index.js';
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

	const palettes = $derived(
		includeExtendedPalettes ? [...CORE_PALETTES, ...EXTENDED_PALETTES] : CORE_PALETTES,
	);
</script>

<Popover.Root bind:open>
	<Popover.Trigger
		aria-label={triggerLabel}
		data-slot="theme-customizer-trigger"
		class={cn(
			'inline-flex h-9 items-center gap-2 rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)] px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
			className,
		)}
	>
		<SlidersHorizontal class="h-4 w-4" aria-hidden="true" />
		<span class="hidden sm:inline">Theme</span>
	</Popover.Trigger>

	<Popover.Portal>
		<Popover.Content
			sideOffset={8}
			align="end"
			data-slot="popover-content"
			class="hiai-popover-surface z-[var(--z-popover)] w-[320px] max-w-[calc(100vw-2rem)] max-h-[80vh] overflow-y-auto p-4 text-popover-foreground"
		>
			{#if !ctx}
				<p class="text-sm text-muted-foreground">
					Wrap your app in <code>&lt;ThemeProvider&gt;</code> to enable live customization.
				</p>
			{:else}
				<div class="space-y-4">
					<!-- Mode -->
					<div>
						<div class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
									onclick={(e) => ctx.setMode(opt.id as 'light' | 'dark' | 'system', e)}
									class={cn(
										'inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 py-1.5 text-xs font-medium transition-colors',
										ctx.mode === opt.id
											? 'border-primary bg-primary text-primary-foreground'
											: 'border-border bg-transparent text-foreground hover:bg-accent',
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
							<div class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
								Surface Style
							</div>
							<div class="grid grid-cols-2 gap-1.5">
								{#each THEME_STYLES as st (st.id)}
									<button
										type="button"
										onclick={() => ctx.setStyle(st.id as ThemeStyleId)}
										class={cn(
											'flex items-center justify-between rounded-[var(--radius-control)] border px-2.5 py-1.5 text-left text-xs font-medium transition-colors',
											ctx.style === st.id
												? 'border-primary bg-accent text-accent-foreground'
												: 'border-border hover:bg-muted',
										)}
									>
										<span>{st.label}</span>
										{#if ctx.style === st.id}
											<Check class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
										{/if}
									</button>
								{/each}
							</div>
							{#if ctx.style === 'editorial'}
								<div class="mt-2 flex items-center gap-1.5">
									<span class="text-[11px] text-muted-foreground">Density:</span>
									{#each ['default', 'pop', 'broadcast'] as d (d)}
										<button
											type="button"
											onclick={() => ctx.setDensity(d as EditorialDensity)}
											class={cn(
												'rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize',
												ctx.density === d
													? 'border-primary bg-primary text-primary-foreground'
													: 'border-border hover:bg-muted',
											)}
										>{d}</button>
									{/each}
								</div>
							{/if}
						</div>
					{/if}

					<!-- Palette -->
					<div>
						<div class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
							Palette
						</div>
						<div class="grid grid-cols-2 gap-1.5">
							{#each palettes as pal (pal.id)}
								{@const swatch = ctx.resolvedMode === 'dark' ? pal.dark : pal.light}
								<button
									type="button"
									onclick={() => ctx.setPalette(pal.id)}
									class={cn(
										'flex items-center gap-2 rounded-[var(--radius-control)] border px-2 py-1.5 text-left text-xs transition-colors',
										ctx.palette === pal.id
											? 'border-primary bg-accent font-medium text-accent-foreground'
											: 'border-border hover:bg-muted',
									)}
								>
									<span
										class="inline-flex h-4 w-4 shrink-0 overflow-hidden rounded-full border border-black/15"
										style="background: linear-gradient(135deg, {swatch.primary} 50%, {swatch.background} 50%);"
										aria-hidden="true"
									></span>
									<span class="truncate">{pal.label}</span>
								</button>
							{/each}
						</div>
					</div>

					<!-- Font -->
					{#if showFonts}
						<div>
							<div class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
								Typography (EN / PT / RU)
							</div>
							<div class="grid grid-cols-2 gap-1.5">
								{#each FONT_PRESETS as f (f.id)}
									<button
										type="button"
										onclick={() => ctx.setFont(f.id as FontPresetId)}
										class={cn(
											'flex items-center justify-between rounded-[var(--radius-control)] border px-2.5 py-1.5 text-left text-xs transition-colors',
											ctx.font === f.id
												? 'border-primary bg-accent font-medium text-accent-foreground'
												: 'border-border hover:bg-muted',
										)}
									>
										<span class="truncate">{f.label}</span>
										{#if f.nativeCyrillic}
											<span class="text-[9px] text-muted-foreground">★</span>
										{/if}
									</button>
								{/each}
							</div>
						</div>
					{/if}
					<!-- Emoji Pack -->
					<div>
						<div class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
							Emoji Pack
						</div>
						<div class="grid grid-cols-2 gap-1.5">
							{#each [{ id: 'native', label: 'System' }, ...BUILTIN_EMOJI_PACKS.map((p) => ({ id: p.id, label: p.label }))] as ep (ep.id)}
								<button
									type="button"
									onclick={() => ctx.setEmojiSet(ep.id)}
									class={cn(
										'flex items-center justify-between rounded-[var(--radius-control)] border px-2.5 py-1.5 text-left text-xs transition-colors',
										ctx.emojiSet === ep.id
											? 'border-primary bg-accent font-medium text-accent-foreground'
											: 'border-border hover:bg-muted',
									)}
								>
									<span class="truncate">{ep.label}</span>
									{#if ctx.emojiSet === ep.id}
										<Check class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
									{/if}
								</button>
							{/each}
						</div>
					</div>
				</div>
			{/if}
		</Popover.Content>
	</Popover.Portal>
</Popover.Root>
