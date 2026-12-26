<script lang="ts">
	import { MessageCircle, Bot, PanelBottomOpen, Square, Maximize2, Sparkles } from 'lucide-svelte';
	import { Button } from '../../components/ui/button/index.js';
	import {
		SelectRoot,
		SelectContent,
		SelectItem,
		SelectTrigger,
		SelectValue,
	} from '../../components/ui/select/index.js';
	import type { MobileDrawerVariant } from '../../mobile/index.js';
	import type { WindowPresentationMode } from '../../floating/index.js';
	import { HeaderNav, type HeaderNavItem } from '../../chrome/index.js';

	interface Props {
		previewDockOnDesktop: boolean;
		dockVariant: 'scrollable' | 'bar' | 'floating-icons';
		floatingLayout: 'split' | 'right' | 'left';
		drawerSide: 'left' | 'right';
		drawerVariant: MobileDrawerVariant;
		feedbackVariant: 'default' | 'compact' | 'glass';
		onOpenSheet: () => void;
		onOpenDrawer: () => void;
		onToggleDockPreview: () => void;
		onSetDockVariant: (v: 'scrollable' | 'bar' | 'floating-icons') => void;
		onSetFloatingLayout: (l: 'split' | 'right' | 'left') => void;
		onSetDrawerSide: (s: 'left' | 'right') => void;
		onSetDrawerVariant: (v: MobileDrawerVariant) => void;
		onSetFeedbackVariant: (v: 'default' | 'compact' | 'glass') => void;
		onOpenFeedback: (m: WindowPresentationMode) => void;
		onOpenAi: (m: WindowPresentationMode) => void;
		headerSearchMode: 'modal' | 'inline';
		onSetHeaderSearchMode: (m: 'modal' | 'inline') => void;
	}

	let {
		previewDockOnDesktop,
		dockVariant,
		floatingLayout,
		drawerSide,
		drawerVariant,
		feedbackVariant,
		onOpenSheet,
		onOpenDrawer,
		onToggleDockPreview,
		onSetDockVariant,
		onSetFloatingLayout,
		onSetDrawerSide,
		onSetDrawerVariant,
		onSetFeedbackVariant,
		onOpenFeedback,
		onOpenAi,
		headerSearchMode,
		onSetHeaderSearchMode,
	}: Props = $props();

	const SHOWCASE_TOP_NAV: ReadonlyArray<HeaderNavItem> = [
		{
			id: 'components',
			label: 'Components',
			children: [
				{ label: 'Buttons & Forms', description: 'Tactile controls & validation', href: '#controls' },
				{ label: 'Carousels', description: 'Photo, video & quote rails', href: '#carousels' },
				{ label: 'Maps & Charts', description: 'Zero-dep SVG data viz', href: '#map-data' },
			],
		},
		{
			id: 'shop',
			label: 'Shop & Markets',
			align: 'end',
			groups: [
				{
					title: 'Regions',
					items: [
						{ label: 'Europe (EU)', description: 'EUR · Multi-language', href: '#commerce' },
						{ label: 'United Kingdom', description: 'GBP · Local offers', href: '#commerce' },
						{ label: 'USA & Canada', description: 'USD / CAD catalogs', href: '#commerce' },
						{ label: 'Brasil', description: 'BRL · PT-BR storefront', href: '#commerce' },
					],
				},
				{
					title: 'Collections',
					items: [
						{ label: 'Featured Finds', description: 'Editorial picks & cutouts', badge: 'Hot', href: '#commerce' },
						{ label: 'Tech & Desk', description: 'Minimal gear guides', href: '#commerce' },
						{ label: 'Home & Gifts', description: 'Curated seasonal boards', href: '#studio-kits' },
					],
				},
			],
		},
		{ label: 'About', href: '#usage-rules' },
	];
</script>

<section id="contacts-ai" class="scroll-mt-24 space-y-5">
	<div class="space-y-1">
		<h2 class="text-xl font-bold text-foreground sm:text-2xl">Mobile Navigation, Floating Contacts &amp; AI Windows</h2>
		<p class="text-xs text-muted-foreground sm:text-sm">
			All interactive chrome controls moved out of the Hero for a clean landing screen. Test swipe-down sheets, swipe-sideways drawers, roving dock arrows, and 3-mode contact/AI windows here.
		</p>
	</div>

	<!-- Desktop Top Dropdown & Mega-Menu -->
	<div class="hiai-surface relative z-20 space-y-3 p-5" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div>
				<h3 class="text-base font-bold text-foreground">Desktop Top Dropdown &amp; Mega-Menu (<code>HeaderNav</code>)</h3>
				<p class="text-xs text-muted-foreground">Hover or click triggers for single-column dropdowns or multi-column mega-menus with keyboard support.</p>
			</div>
			<span class="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">Hover + Click</span>
		</div>
		<div class="flex min-h-[56px] flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border bg-background/80 px-4 py-2">
			<span class="text-xs font-bold tracking-tight text-foreground">Store Demo</span>
			<HeaderNav items={SHOWCASE_TOP_NAV} class="!flex flex-wrap" ariaLabel="Showcase top dropdown navigation" />
		</div>
	</div>

	<!-- Mobile Lab -->
	<div class="hiai-surface space-y-4 p-5" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h3 class="text-base font-bold text-foreground">Mobile Chrome &amp; Swipe Gestures Lab</h3>
			<span class="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">44px touch targets</span>
		</div>

		<div class="flex flex-wrap items-center gap-2.5">
			<Button onclick={onOpenSheet}>Open BottomSheet (Swipe ↓)</Button>
			<Button variant="outline" onclick={onOpenDrawer}>Open MobileDrawer (Swipe ↔)</Button>
			<Button variant="outline" aria-pressed={previewDockOnDesktop} onclick={onToggleDockPreview}>
				{previewDockOnDesktop ? 'Hide Bottom Dock' : 'Preview Bottom Dock'}
			</Button>
		</div>

		<div class="grid gap-3 pt-1 md:grid-cols-2 lg:grid-cols-4">
			<div class="space-y-2 rounded-[var(--radius-control)] border border-border bg-muted/35 p-3.5 text-xs">
				<div class="font-bold text-foreground">Top Header Search Mode</div>
				<div class="flex flex-wrap gap-1">
					{#each [
						{ id: 'modal', label: 'Modal Trigger' },
						{ id: 'inline', label: 'Inline Bar' },
					] as smOpt (smOpt.id)}
						<button
							type="button"
							aria-pressed={headerSearchMode === smOpt.id}
							onclick={() => onSetHeaderSearchMode(smOpt.id as 'modal' | 'inline')}
							class="rounded-[var(--radius-control)] border px-2.5 py-1 font-medium transition-colors {headerSearchMode === smOpt.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground'}"
						>{smOpt.label}</button>
					{/each}
				</div>
				<p class="text-[11px] text-muted-foreground">Switch between popup modal search and plain inline input in the top bar.</p>
			</div>

			<div class="space-y-2 rounded-[var(--radius-control)] border border-border bg-muted/35 p-3.5 text-xs">
				<div class="font-bold text-foreground">Bottom Dock Variant</div>
				<div class="flex flex-wrap gap-1">
					{#each [
						{ id: 'scrollable', label: 'Scrollable' },
						{ id: 'bar', label: 'Bar (5)' },
						{ id: 'floating-icons', label: 'Icons (5)' },
					] as dv (dv.id)}
						<button
							type="button"
							aria-pressed={dockVariant === dv.id}
							onclick={() => onSetDockVariant(dv.id as 'scrollable' | 'bar' | 'floating-icons')}
							class="rounded-[var(--radius-control)] border px-2.5 py-1 font-medium transition-colors {dockVariant === dv.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground'}"
						>{dv.label}</button>
					{/each}
				</div>
				<p class="text-[11px] text-muted-foreground">Keyboard arrow keys move across dock items cleanly.</p>
			</div>

			<div class="space-y-2 rounded-[var(--radius-control)] border border-border bg-muted/35 p-3.5 text-xs">
				<div class="font-bold text-foreground">Floating Contacts Placement</div>
				<div class="flex flex-wrap gap-1">
					{#each [
						{ id: 'split', label: 'Split L+R' },
						{ id: 'right', label: 'Right' },
						{ id: 'left', label: 'Left' },
					] as opt (opt.id)}
						<button
							type="button"
							aria-pressed={floatingLayout === opt.id}
							onclick={() => onSetFloatingLayout(opt.id as 'split' | 'right' | 'left')}
							class="rounded-[var(--radius-control)] border px-2.5 py-1 font-medium transition-colors {floatingLayout === opt.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground'}"
						>{opt.label}</button>
					{/each}
				</div>
				<p class="text-[11px] text-muted-foreground">Positions both Contacts and ScrollToTop cleanly above docks.</p>
			</div>

			<div class="space-y-2 rounded-[var(--radius-control)] border border-border bg-muted/35 p-3.5 text-xs">
				<div class="font-bold text-foreground">Drawer Side &amp; Style</div>
				<div class="flex flex-wrap items-center gap-1.5">
					{#each ['left', 'right'] as s (s)}
						<button
							type="button"
							aria-pressed={drawerSide === s}
							onclick={() => onSetDrawerSide(s as 'left' | 'right')}
							class="rounded-[var(--radius-control)] border px-2.5 py-1 font-medium capitalize transition-colors {drawerSide === s ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground'}"
						>{s}</button>
					{/each}
					<div class="min-w-[160px]">
						<SelectRoot
							type="single"
							value={drawerVariant}
							onValueChange={(v: string) => {
								if (v) onSetDrawerVariant(v as MobileDrawerVariant);
							}}
						>
							<SelectTrigger aria-label="Mobile drawer style variant" class="h-8 text-xs">
								<SelectValue placeholder="Drawer style" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="auto" label="Auto (by theme)">Auto (by theme)</SelectItem>
								<SelectItem value="compact" label="Compact">Compact</SelectItem>
								<SelectItem value="floating" label="Floating Card">Floating Card</SelectItem>
								<SelectItem value="editorial" label="Editorial">Editorial</SelectItem>
								<SelectItem value="fullscreen" label="Fullscreen Bold">Fullscreen Bold</SelectItem>
							</SelectContent>
						</SelectRoot>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Contacts & AI Windows -->
	<div class="grid gap-4 lg:grid-cols-2">
		<div class="hiai-surface flex flex-col justify-between gap-4 p-5" data-slot="card">
			<div class="space-y-3">
				<div class="flex items-center justify-between gap-2">
					<div class="flex items-center gap-2">
						<div class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-primary text-primary-foreground">
							<MessageCircle class="h-4 w-4" aria-hidden="true" />
						</div>
						<h3 class="text-lg font-bold text-foreground">Contact &amp; Feedback Windows</h3>
					</div>
					<span class="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">3 Modes</span>
				</div>
				<p class="text-xs leading-relaxed text-muted-foreground">
					Switch live between anchored popup, centered floating modal, and full-screen support workspace without losing form data.
				</p>
				<div class="flex flex-wrap items-center gap-1.5 text-xs">
					<span class="font-medium text-muted-foreground">Style:</span>
					{#each ['default', 'compact', 'glass'] as v (v)}
						<button
							type="button"
							aria-pressed={feedbackVariant === v}
							onclick={() => onSetFeedbackVariant(v as 'default' | 'compact' | 'glass')}
							class="rounded-full border px-2.5 py-0.5 font-medium capitalize transition-colors {feedbackVariant === v ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted'}"
						>{v}</button>
					{/each}
				</div>
			</div>
			<div class="flex flex-wrap gap-2">
				<Button size="sm" onclick={() => onOpenFeedback('popover')}>
					<PanelBottomOpen class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
					Popup
				</Button>
				<Button size="sm" variant="outline" onclick={() => onOpenFeedback('modal')}>
					<Square class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
					Modal
				</Button>
				<Button size="sm" variant="outline" onclick={() => onOpenFeedback('fullscreen')}>
					<Maximize2 class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
					Full Screen
				</Button>
			</div>
		</div>

		<div class="hiai-surface flex flex-col justify-between gap-4 p-5" data-slot="card">
			<div class="space-y-3">
				<div class="flex items-center justify-between gap-2">
					<div class="flex items-center gap-2">
						<div class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-primary text-primary-foreground">
							<Bot class="h-4 w-4" aria-hidden="true" />
						</div>
						<h3 class="text-lg font-bold text-foreground">AI Assistant Windows</h3>
					</div>
					<span class="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">Rich Replies</span>
				</div>
				<div class="space-y-2 rounded-[var(--radius-control)] border border-border bg-muted/40 p-3 text-xs">
					<div class="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
						<Sparkles class="h-3 w-3 text-primary" aria-hidden="true" />
						<span>Collapsible Reasoning · Code + Copy · Citations · Thumbs · Retry</span>
					</div>
					<div class="rounded border border-border bg-card px-2.5 py-1.5 font-mono text-[11px] text-foreground">
						&lt;AiAssistantWindow bind:mode onSend=&#123;reply&#125; /&gt;
					</div>
				</div>
			</div>
			<div class="flex flex-wrap gap-2">
				<Button size="sm" onclick={() => onOpenAi('popover')}>
					<PanelBottomOpen class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
					Popup
				</Button>
				<Button size="sm" variant="outline" onclick={() => onOpenAi('modal')}>
					<Square class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
					Modal
				</Button>
				<Button size="sm" variant="outline" onclick={() => onOpenAi('fullscreen')}>
					<Maximize2 class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
					Full Screen
				</Button>
			</div>
		</div>
	</div>
</section>
