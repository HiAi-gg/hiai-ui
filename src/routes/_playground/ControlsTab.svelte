<script lang="ts">
	import { toast } from 'svelte-sonner';
	import {
		MoreHorizontal,
		Copy,
		FileText,
		Trash2,
		SlidersHorizontal,
		Rocket,
		AlertTriangle,
		ChevronsUpDown,
		Send,
		Search,
		Keyboard,
	} from 'lucide-svelte';
	import { Flag, TOP_WORLD_LANGUAGES } from '../../flags/index.js';
	import Alert from '../../components/ui/alert/Alert.svelte';
	import ProgressBar from '../../components/ui/feedback/ProgressBar.svelte';
	import Disclosure from '../../components/ui/disclosure/Disclosure.svelte';
	import { Field, FieldError, FormNotification } from '../../components/ui/field/index.js';
	import SearchBar from '../../components/SearchBar.svelte';
	import { Button } from '../../components/ui/button/index.js';
	import DatePicker from '../../components/DatePicker.svelte';
	import DateRangePicker from '../../components/DateRangePicker.svelte';
	import { Input } from '../../components/ui/input/index.js';
	import { Textarea } from '../../components/ui/textarea/index.js';
	import { Checkbox } from '../../components/ui/checkbox/index.js';
	import { Switch } from '../../components/ui/switch/index.js';
	import { RadioGroup, RadioGroupItem } from '../../components/ui/radio-group/index.js';
	import { SelectRoot, SelectTrigger, SelectContent, SelectItem, SimpleSelect } from '../../components/ui/select/index.js';
	import { Chip, MetaLabel, MetaRow } from '../../content/index.js';
	import { Sheet, type SheetSide } from '../../mobile/index.js';
	import { ShareLinks } from '../../chrome/index.js';
	import { AuthSignInForm } from '../../auth/index.js';
	import StatusBadge from '../../components/StatusBadge.svelte';
	import Pagination from '../../components/Pagination.svelte';
	import * as Combobox from '../../components/ui/combobox/index.js';
	import * as DropdownMenu from '../../components/ui/dropdown-menu/index.js';
	import * as Popover from '../../components/ui/popover/index.js';

	interface Props {
		controlsTitle: string;
		overlaysTitle: string;
		onOpenDialog: () => void;
		onOpenConfirmPublish: () => void;
		onOpenConfirmDelete: () => void;
		onOpenSearch: () => void;
		onOpenShortcuts: () => void;
		onOpenAgeGate: () => void;
		headerSearchMode: 'modal' | 'inline';
		onSetHeaderSearchMode: (m: 'modal' | 'inline') => void;
	}

	let {
		controlsTitle,
		overlaysTitle,
		onOpenDialog,
		onOpenConfirmPublish,
		onOpenConfirmDelete,
		onOpenSearch,
		onOpenShortcuts,
		onOpenAgeGate,
		headerSearchMode,
		onSetHeaderSearchMode,
	}: Props = $props();

	let formName = $state('');
	let formEmail = $state('');
	let formNotes = $state('');
	let formPlan = $state('full-platform');
	let formLang = $state('en');
	let formDate = $state('');
	let formRangeStart = $state('');
	let formRangeEnd = $state('');
	let comboboxQuery = $state('');
	let formStylePref = $state('hiai');
	let formAgree = $state(false);
	let formNewsletter = $state(true);
	let formErrors = $state<{ name?: string; email?: string; agree?: string }>({});
	let formBanner = $state<{ kind: 'success' | 'error' | 'info'; message: string } | null>(null);
	let popoverCompact = $state(false);
	let simplePlan = $state('full-platform');
	let activeChips = $state<string[]>(['ui', 'oss']);
	let sheetOpen = $state(false);
	let sheetSide = $state<SheetSide>('right');
	let demoPage = $state(2);

	function toggleChip(id: string) {
		activeChips = activeChips.includes(id)
			? activeChips.filter((c) => c !== id)
			: [...activeChips, id];
	}

	function openSheet(side: SheetSide) {
		sheetSide = side;
		sheetOpen = true;
	}

	const PLAN_OPTIONS = [
		{ value: 'design-system', label: 'Design System (UI Tokens)' },
		{ value: 'docsmint-editor', label: 'DocsMint Editor Pack' },
		{ value: 'full-platform', label: 'Full Platform (UI + SDK)' },
	] as const;

	const selectedPlanLabel = $derived(
		PLAN_OPTIONS.find((o) => o.value === formPlan)?.label ?? 'Choose bundle...',
	);

	const filteredLanguages = $derived(
		comboboxQuery.trim()
			? TOP_WORLD_LANGUAGES.filter((l) => {
					const q = comboboxQuery.trim().toLowerCase();
					return (
						l.name.toLowerCase().includes(q) ||
						l.englishName.toLowerCase().includes(q) ||
						l.code.toLowerCase().includes(q)
					);
				})
			: TOP_WORLD_LANGUAGES,
	);

	function handleFormSubmit(e: SubmitEvent) {
		e.preventDefault();
		const nextErrors: { name?: string; email?: string; agree?: string } = {};
		if (!formName.trim()) nextErrors.name = 'Please enter your name.';
		if (!formEmail.trim() || !formEmail.includes('@')) nextErrors.email = 'Please enter a valid email address.';
		if (!formAgree) nextErrors.agree = 'Confirm OSS license terms before submitting.';
		formErrors = nextErrors;
		if (Object.keys(nextErrors).length > 0) {
			formBanner = { kind: 'error', message: 'Please fix the highlighted fields below.' };
			toast.error('Form validation failed');
			return;
		}
		formBanner = {
			kind: 'success',
			message: `Saved preferences for ${formName.trim()} (${selectedPlanLabel}, ${formLang.toUpperCase()}, ${formStylePref}).`,
		};
		toast.success(`Submitted for ${formName.trim()}!`);
	}
</script>

<section id="controls" class="scroll-mt-24 grid gap-4 lg:grid-cols-2">
	<!-- Card 1: Validated Form & Inputs -->
	<form class="hiai-surface space-y-4 p-5" data-slot="card" onsubmit={handleFormSubmit} novalidate>
		<div class="flex items-center justify-between gap-2">
			<h2 class="text-lg font-semibold text-foreground">{controlsTitle}</h2>
			<span class="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">Bits UI + Validation</span>
		</div>

		<FormNotification
			kind={formBanner?.kind ?? 'info'}
			message={formBanner?.message ?? null}
			dismissible={true}
			onDismiss={() => (formBanner = null)}
		/>

		<div class="flex flex-wrap items-center gap-3 rounded-[var(--radius-control)] border border-border/70 bg-muted/25 p-3">
			<div class="text-[11px] font-medium text-muted-foreground">Expanding inputs:</div>
			<SearchBar placeholder="Click to expand..." expandOnFocus={true} compactClass="sm:w-44" expandedClass="sm:w-72" onSearch={(q) => toast.info(`Search: ${q}`)} />
			<Input placeholder="Focus to widen..." expandOnFocus={true} aria-label="Expanding text input demo" />
		</div>

		<div class="grid gap-3 sm:grid-cols-2">
			<Field label="Full name" forId="pg-name" required={true}>
				<Input id="pg-name" bind:value={formName} placeholder="Alex Rivera" aria-invalid={formErrors.name ? 'true' : undefined} />
				<FieldError message={formErrors.name} />
			</Field>
			<Field label="Email address" forId="pg-email" required={true}>
				<Input id="pg-email" type="email" bind:value={formEmail} placeholder="alex@example.com" aria-invalid={formErrors.email ? 'true' : undefined} />
				<FieldError message={formErrors.email} />
			</Field>
		</div>

		<div class="grid gap-3 sm:grid-cols-2">
			<Field label="Bundle (Select)" forId="pg-select">
				<SelectRoot type="single" bind:value={formPlan}>
					<SelectTrigger id="pg-select" class="w-full" aria-label="Choose bundle">
						<span>{selectedPlanLabel}</span>
						<ChevronsUpDown class="h-4 w-4 opacity-50" aria-hidden="true" />
					</SelectTrigger>
					<SelectContent>
						{#each PLAN_OPTIONS as opt (opt.value)}
							<SelectItem value={opt.value} label={opt.label} />
						{/each}
					</SelectContent>
				</SelectRoot>
			</Field>

			<Field label="Locale (Combobox)" forId="pg-combo">
				<Combobox.Root type="single" bind:value={formLang} onOpenChange={(o) => { if (!o) comboboxQuery = ''; }}>
					<div class="relative flex items-center">
						<Combobox.Input
							id="pg-combo"
							class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 pr-8 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
							placeholder="Search 10 languages..."
							oninput={(e) => (comboboxQuery = (e.currentTarget as HTMLInputElement).value)}
						/>
						<Combobox.Trigger class="absolute right-2 text-muted-foreground hover:text-foreground" aria-label="Toggle language list">
							<ChevronsUpDown class="h-4 w-4" aria-hidden="true" />
						</Combobox.Trigger>
					</div>
					<Combobox.Content>
						{#each filteredLanguages as lang (lang.code)}
							<Combobox.Item value={lang.code} label="{lang.name} ({lang.englishName})">
								<span class="inline-flex items-center gap-2">
									<Flag code={lang.code} size={15} decorative />
									<span>{lang.name}</span>
								</span>
							</Combobox.Item>
						{/each}
					</Combobox.Content>
				</Combobox.Root>
			</Field>
		</div>

		<Field label="Project notes" forId="pg-notes">
			<Textarea id="pg-notes" bind:value={formNotes} rows={2} placeholder="EN / PT / RU / العربية / 中文..." />
		</Field>

		<div class="grid gap-3 sm:grid-cols-2">
			<Field label="Launch date (portaled DatePicker)" forId="pg-date">
				<DatePicker id="pg-date" bind:value={formDate} placeholder="Choose date" />
			</Field>
			<div class="space-y-1.5">
				<span class="block text-xs font-medium text-foreground">Campaign range (DateRangePicker)</span>
				<DateRangePicker bind:start={formRangeStart} bind:end={formRangeEnd} placeholder="Start → End" />
			</div>
		</div>

		<div class="space-y-2">
			<span class="text-xs font-medium text-foreground">Preferred surface style (RadioGroup)</span>
			<RadioGroup bind:value={formStylePref} class="flex flex-wrap gap-4">
				{#each [
					{ id: 'hiai', label: 'HiAi Canon' },
					{ id: 'glass', label: 'Glass' },
					{ id: 'editorial', label: 'Editorial' },
				] as item (item.id)}
					<label class="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground">
						<RadioGroupItem value={item.id} />
						<span>{item.label}</span>
					</label>
				{/each}
			</RadioGroup>
		</div>

		<div class="flex flex-wrap items-center justify-between gap-3 pt-1">
			<div class="space-y-1.5">
				<label class="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground">
					<Checkbox bind:checked={formAgree} />
					<span>Accept MIT OSS terms</span>
				</label>
				<FieldError message={formErrors.agree} />
			</div>
			<label class="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
				<Switch bind:checked={formNewsletter} ariaLabel="Subscribe to release updates" />
				<span>Release notes</span>
			</label>
		</div>

		<div class="flex flex-wrap gap-2 pt-1">
			<Button type="submit">
				<Send class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
				Submit Form
			</Button>
			<Button
				type="button"
				variant="outline"
				onclick={() => {
					formName = '';
					formEmail = '';
					formNotes = '';
					formAgree = false;
					formErrors = {};
					formBanner = null;
				}}
			>Reset</Button>
		</div>
	</form>

	<!-- Card 2: Overlays, Dialogs & Keyboard/Touch Tools -->
	<div class="hiai-surface space-y-4 p-5" data-slot="card">
		<h2 class="text-lg font-semibold text-foreground">{overlaysTitle}</h2>
		<Alert variant="info" title="Focus-Trapped & Portal-Safe">
			Every Dropdown, Select, Combobox, Popover, Dialog, SearchModal, and ConfirmDialog traps focus, supports <code>Escape</code>, and restores focus cleanly.
		</Alert>

		<div class="flex flex-wrap gap-2.5">
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline">
							<MoreHorizontal class="mr-1.5 h-4 w-4" aria-hidden="true" />
							Actions Menu
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					<DropdownMenu.Item onSelect={() => toast.info('Duplicated draft')}>
						<Copy class="mr-2 h-4 w-4" aria-hidden="true" />
						<span>Duplicate item</span>
					</DropdownMenu.Item>
					<DropdownMenu.Item onSelect={onOpenDialog}>
						<FileText class="mr-2 h-4 w-4" aria-hidden="true" />
						<span>Open modal dialog</span>
					</DropdownMenu.Item>
					<DropdownMenu.Separator />
					<DropdownMenu.Item class="text-destructive focus:text-destructive" onSelect={onOpenConfirmDelete}>
						<Trash2 class="mr-2 h-4 w-4" aria-hidden="true" />
						<span>Delete workspace…</span>
					</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>

			<Popover.Root>
				<Popover.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline">
							<SlidersHorizontal class="mr-1.5 h-4 w-4" aria-hidden="true" />
							Popover
						</Button>
					{/snippet}
				</Popover.Trigger>
				<Popover.Content>
					<div class="space-y-3">
						<div>
							<h3 class="text-sm font-semibold text-foreground">Quick Inspector</h3>
							<p class="text-xs text-muted-foreground">Contextual settings anchored cleanly to its trigger.</p>
						</div>
						<label class="flex items-center justify-between text-xs text-foreground">
							<span>Compact density</span>
							<Switch bind:checked={popoverCompact} ariaLabel="Compact density" />
						</label>
						<Popover.Close>
							{#snippet child({ props })}
								<Button {...props} size="sm" variant="outline" class="w-full">Done</Button>
							{/snippet}
						</Popover.Close>
					</div>
				</Popover.Content>
			</Popover.Root>

			<Button variant="outline" onclick={onOpenDialog}>Open Dialog</Button>
			<Button onclick={onOpenConfirmPublish}>
				<Rocket class="mr-1.5 h-4 w-4" aria-hidden="true" />
				Confirm Publish
			</Button>
			<Button variant="destructive" onclick={onOpenConfirmDelete}>
				<AlertTriangle class="mr-1.5 h-4 w-4" aria-hidden="true" />
				Delete (w/ Reason)
			</Button>
		</div>

		<div class="flex flex-wrap gap-2 border-t border-border pt-3">
			<Button size="sm" variant="outline" onclick={onOpenSearch}>
				<Search class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
				SearchModal
			</Button>
			<Button size="sm" variant="outline" onclick={onOpenShortcuts}>
				<Keyboard class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
				Shortcuts
			</Button>
			<Button size="sm" variant="outline" onclick={onOpenAgeGate}>AgeGate Preview</Button>
		</div>

		<div class="space-y-2.5 rounded-[var(--radius-control)] border border-border bg-muted/35 p-3.5">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<span class="text-xs font-semibold text-foreground">Top Header Search Mode</span>
				<div class="inline-flex rounded-[var(--radius-control)] border border-border bg-card p-0.5 text-[11px]" role="group" aria-label="Header search mode">
					<button
						type="button"
						aria-pressed={headerSearchMode === 'modal'}
						onclick={() => onSetHeaderSearchMode('modal')}
						class="rounded-[calc(var(--radius-control)-2px)] px-2.5 py-1 font-medium transition-colors {headerSearchMode === 'modal' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
					>Modal Trigger</button>
					<button
						type="button"
						aria-pressed={headerSearchMode === 'inline'}
						onclick={() => onSetHeaderSearchMode('inline')}
						class="rounded-[calc(var(--radius-control)-2px)] px-2.5 py-1 font-medium transition-colors {headerSearchMode === 'inline' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
					>Inline Bar</button>
				</div>
			</div>
			<div class="flex flex-wrap items-center gap-2">
				<SearchBar mode="modal" size="sm" placeholder="Modal search..." onOpenModal={onOpenSearch} compactClass="w-36" />
				<SearchBar mode="inline" size="sm" placeholder="Inline search (no popup)..." onSearch={(q) => toast.info(`Inline search: ${q}`)} compactClass="sm:w-48" expandedClass="sm:w-64" />
			</div>
		</div>

		<ProgressBar label="System readiness (UI + SDK parity)" value={98} showValue />

		<Disclosure title="Touch & Keyboard Ergonomics">
			Use <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">⌘K</kbd> for Search, <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">?</kbd> for Shortcuts, <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">Alt+1..9</kbd> for Workspaces, <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">[ / ]</kbd> for Prev/Next tab, and <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">Shift+D</kbd> for Dark mode.
		</Disclosure>

		<div class="flex flex-wrap gap-2 pt-1">
			<Button size="sm" variant="secondary" onclick={() => toast.success('Saved successfully!')}>Toast Success</Button>
			<Button size="sm" variant="secondary" onclick={() => toast.warning('Check unsaved changes')}>Toast Warning</Button>
			<Button size="sm" variant="secondary" onclick={() => toast.error('Network request failed')}>Toast Error</Button>
		</div>
	</div>

	<!-- Card 3: v1.9.0 Essentials (SimpleSelect · Chip · 4-Side Sheet · Meta · Share · Auth) -->
	<div class="hiai-surface space-y-5 p-5 lg:col-span-2" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div class="space-y-0.5">
				<MetaLabel>Added in v1.9.0 / v1.10.0</MetaLabel>
				<h3 class="text-lg font-bold text-foreground">SimpleSelect, Chips, Sheet, StatusBadge, Pagination, ShareLinks &amp; Auth</h3>
			</div>
			<ShareLinks title="HiAi-UI v1.10.0" url="https://hiai.gg/ui/" />
		</div>

		<div class="grid gap-5 lg:grid-cols-3">
			<div class="space-y-4">
				<SimpleSelect
					id="pg-simple-select"
					label="SimpleSelect (1-line Bits UI wrapper)"
					bind:value={simplePlan}
					options={[
						{ value: 'design-system', label: 'Design System (UI Tokens)' },
						{ value: 'docsmint-editor', label: 'DocsMint Editor Pack' },
						{ value: 'full-platform', label: 'Full Platform (UI + SDK)' },
					]}
					onValueChange={(v) => toast.info(`SimpleSelect: ${v}`)}
				/>

				<div class="space-y-2">
					<MetaLabel>Chips (toggle &amp; link)</MetaLabel>
					<div class="flex flex-wrap gap-1.5">
						{#each [
							{ id: 'ui', label: 'UI Kit' },
							{ id: 'oss', label: 'MIT OSS' },
							{ id: 'rtl', label: 'Arabic RTL' },
						] as chip (chip.id)}
							<Chip selected={activeChips.includes(chip.id)} onclick={() => toggleChip(chip.id)}>
								{chip.label}
							</Chip>
						{/each}
						<Chip href="#integration" size="sm">Docs Link ↗</Chip>
					</div>
				</div>

				<div class="space-y-2">
					<MetaLabel>4-Side Sheet</MetaLabel>
					<div class="flex flex-wrap gap-1.5">
						{#each (['top', 'right', 'bottom', 'left'] as const) as side (side)}
							<Button size="sm" variant="outline" class="capitalize" onclick={() => openSheet(side)}>
								{side}
							</Button>
						{/each}
					</div>
				</div>
			</div>

			<div class="space-y-3 rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)] p-4">
				<MetaLabel>MetaLabel + MetaRow</MetaLabel>
				<MetaRow
					rows={[
						{ label: 'Package', value: '@hiai-gg/hiai-ui@1.10.0', tone: 'info' },
						{ label: 'Styles', value: '11 surface presets', tone: 'default' },
						{ label: 'Contrast', value: 'WCAG AA (76 schemes)', tone: 'success' },
						{ label: 'Legacy Themes', value: 'Removed', tone: 'danger' },
					]}
				/>
				<div class="space-y-2 border-t border-[var(--surface-border)] pt-3">
					<MetaLabel>StatusBadge (translated label prop)</MetaLabel>
					<div class="flex flex-wrap gap-1.5">
						<StatusBadge status="active" label="Live" />
						<StatusBadge status="past_due" label="Past due" />
						<StatusBadge status="failed" label="Needs retry" />
						<StatusBadge status="published" />
					</div>
				</div>
				<div class="space-y-2 border-t border-[var(--surface-border)] pt-3">
					<MetaLabel>Pagination</MetaLabel>
					<Pagination
						bind:page={demoPage}
						totalPages={10}
						showSummary={true}
						class="justify-start"
						onPageChange={(p) => toast.info(`Page ${p}`)}
					/>
				</div>
			</div>

			<AuthSignInForm
				title="AuthSignInForm"
				subtitle="Backend-agnostic form from @hiai-gg/hiai-ui/auth"
				class="max-w-none"
				onSignIn={({ email }) => {
					toast.success(`Demo sign-in submitted for ${email}`);
				}}
			/>
		</div>
	</div>
</section>

<Sheet bind:open={sheetOpen} side={sheetSide} title="Sheet — {sheetSide}">
	<div class="space-y-3 text-sm text-muted-foreground">
		<p>
			Accessible 4-side slide-over sheet from <code class="rounded bg-muted px-1 py-0.5 text-xs">@hiai-gg/hiai-ui/mobile</code> using <code class="rounded bg-muted px-1 py-0.5 text-xs">.hiai-popover-surface</code>, portal, focus trap, backdrop click, and Escape close.
		</p>
		<MetaRow
			rows={[
				{ label: 'Side', value: sheetSide, tone: 'info' },
				{ label: 'Safe-area', value: 'Enabled', tone: 'success' },
			]}
		/>
	</div>
	{#snippet footer()}
		<Button class="w-full" onclick={() => (sheetOpen = false)}>Close Sheet</Button>
	{/snippet}
</Sheet>
