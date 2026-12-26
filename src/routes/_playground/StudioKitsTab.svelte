<script lang="ts">
	import { toast } from 'svelte-sonner';
	import { ThemeScope, THEME_STYLES, type ThemeStyleId } from '../../theme/index.js';
	import {
		TemplatePicker,
		SortableList,
		ViewportSwitcher,
		SaveStatusIndicator,
		SectionInspector,
		RevisionHistory,
		type SortableSectionItem,
		type PreviewViewport,
	} from '../../studio/index.js';
	import { HotspotImage, type HotspotItem } from '../../hotspot/index.js';
	import { StorefrontHeader, StorefrontHero } from '../../commerce/index.js';
	import { DiscoverCard, DevicePreviewGallery } from '../../discover/index.js';
	import { ActiveFilterChips, DirectoryBusinessCard, DirectoryResourceCard } from '../../directory/index.js';
	import { TourCard, ItineraryTimeline, TourInquiryForm } from '../../travel/index.js';

	let previewStyleA = $state<ThemeStyleId>('chamfer');
	let previewStyleB = $state<ThemeStyleId>('clay');
	let previewModeB = $state<'light' | 'dark'>('dark');

	let selectedTemplate = $state('storefront-editorial');
	let viewport = $state<PreviewViewport>(1440);
	let sections = $state<SortableSectionItem[]>([
		{ id: 'sec-hero', label: 'Hero Cover', type: 'hero', visible: true },
		{ id: 'sec-board', label: 'Interactive Board', type: 'hotspot-collection', visible: true },
		{ id: 'sec-grid', label: 'Product Grid', type: 'product-grid', visible: true },
		{ id: 'sec-footer', label: 'Footer CTA', type: 'cta-footer', visible: true },
	]);
	let selectedSectionId = $state<string | null>('sec-hero');
	let inspectorVals = $state({
		heading: 'Morning Table Collection',
		body: 'Editorial objects paired with accessible synchronized list selection.',
		imageUrl: '',
		ctaLabel: 'Explore',
		ctaHref: '#collection',
		variant: 'editorial',
	});

	let imageVersion = $state(1);
	let hotspotsVerifiedVersion = $state(1);
	let hotspotEditMode = $state(false);
	let hotspotItems = $state<HotspotItem[]>([
		{
			id: 'item-kettle',
			variantId: 'var-a-ivory',
			label: 'Atelier Ceramic Kettle',
			subtitle: 'Ivory · Matte Stoneware',
			priceLabel: '€68.00',
			href: '#kettle',
			x: 0.34,
			y: 0.48,
			note: 'Centered on the linen table beside the cup.',
		},
		{
			id: 'item-napkin',
			variantId: 'var-b-stripe',
			label: 'Striped Linen Napkin',
			subtitle: 'Set of 2 · Washed Flax',
			priceLabel: '€24.00',
			href: '#napkin',
			x: 0.68,
			y: 0.66,
			note: 'Folded under the stoneware plate.',
		},
		{
			id: 'item-spoon',
			variantId: 'var-c-brass',
			label: 'Brushed Brass Spoon',
			subtitle: 'Unavailable in EU market',
			unavailable: true,
			x: 0.56,
			y: 0.28,
		},
	]);

	let filterChips = $state([
		{ key: 'category', label: 'Category', value: 'Accounting' },
		{ key: 'city', label: 'City', value: 'Harbor City' },
		{ key: 'lang', label: 'Language', value: 'EN / PT' },
	]);

	const SAMPLE_HOTSPOT_SVG =
		'data:image/svg+xml;utf8,' +
		encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
				<defs>
					<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
						<stop offset="0%" stop-color="#f7efe8"/>
						<stop offset="100%" stop-color="#e7ded4"/>
					</linearGradient>
				</defs>
				<rect width="800" height="500" fill="url(#bg)"/>
				<ellipse cx="272" cy="240" rx="64" ry="74" fill="#fffdf9" stroke="#c8bfb4" stroke-width="3"/>
				<path d="M336 225 C372 225 372 272 336 272" fill="none" stroke="#c8bfb4" stroke-width="8" stroke-linecap="round"/>
				<rect x="470" y="290" width="145" height="90" rx="8" fill="#d48495" fill-opacity="0.72"/>
				<line x1="470" y1="315" x2="615" y2="315" stroke="#ffffff" stroke-width="4" stroke-opacity="0.75"/>
				<line x1="470" y1="345" x2="615" y2="345" stroke="#ffffff" stroke-width="4" stroke-opacity="0.75"/>
				<rect x="438" y="88" width="16" height="108" rx="8" fill="#c39a54"/>
				<ellipse cx="446" cy="96" rx="18" ry="24" fill="#d1a862"/>
				<text x="28" y="470" font-family="sans-serif" font-size="14" fill="#6b6156">Synthetic OSS Demo Scene (Atelier Nord)</text>
			</svg>`,
		);
</script>

<section id="studio-kits" class="scroll-mt-24 space-y-8">
	<div class="space-y-1">
		<h2 class="text-xl font-bold text-foreground sm:text-2xl">Studio, Discover, Hotspot, Directory &amp; Travel Kits</h2>
		<p class="max-w-3xl text-xs text-muted-foreground sm:text-sm">
			Modular v1.8 subpath kits (<code>./studio</code>, <code>./discover</code>, <code>./hotspot</code>, <code>./directory</code>, <code>./travel</code>) with isolated <code>ThemeScope</code> previews and zero leakage into the host workspace.
		</p>
	</div>

	<!-- 1. Scoped Theme Isolation -->
	<div class="hiai-surface space-y-4 p-5" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div>
				<h3 class="text-base font-bold text-foreground">Isolated Preview Scopes (<code>ThemeScope</code>)</h3>
				<p class="text-xs text-muted-foreground">Switching either preview below NEVER changes the host page theme or the sibling preview.</p>
			</div>
			<SaveStatusIndicator status="saved" revision={3} />
		</div>
		<div class="grid gap-4 lg:grid-cols-2">
			<div class="space-y-2">
				<div class="flex flex-wrap items-center gap-1 text-[11px]">
					<span class="font-semibold text-muted-foreground">Scope A:</span>
					{#each ['hiai', 'chamfer', 'wire', 'brutal'] as s (s)}
						<button
							type="button"
							aria-pressed={previewStyleA === s}
							onclick={() => (previewStyleA = s as ThemeStyleId)}
							class="rounded-full border px-2 py-0.5 font-medium {previewStyleA === s ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground'}"
						>{s}</button>
					{/each}
				</div>
				<ThemeScope mode="light" style={previewStyleA} palette="cobalt-pro" class="overflow-hidden rounded-[var(--radius-panel)] border border-border">
					<StorefrontHeader brandName="Atelier Nord" variant="bold-grid" marketLabel="EU" savedCount={2} />
					<div class="p-4">
						<StorefrontHero
							variant="bold-grid"
							kicker="Preview A · Light"
							title="Bold Grid Storefront"
							subtitle="Isolated light theme inside any host mode."
							ctaLabel="Inspect"
							onCtaClick={() => toast.info(`Scope A (${previewStyleA})`)}
						/>
					</div>
				</ThemeScope>
			</div>

			<div class="space-y-2">
				<div class="flex flex-wrap items-center gap-1 text-[11px]">
					<span class="font-semibold text-muted-foreground">Scope B:</span>
					{#each ['clay', 'pop', 'glass', 'editorial'] as s (s)}
						<button
							type="button"
							aria-pressed={previewStyleB === s}
							onclick={() => (previewStyleB = s as ThemeStyleId)}
							class="rounded-full border px-2 py-0.5 font-medium {previewStyleB === s ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground'}"
						>{s}</button>
					{/each}
					<button
						type="button"
						onclick={() => (previewModeB = previewModeB === 'dark' ? 'light' : 'dark')}
						class="ml-auto rounded-full border border-border bg-card px-2 py-0.5 font-semibold"
					>Mode: {previewModeB}</button>
				</div>
				<ThemeScope mode={previewModeB} style={previewStyleB} palette="violet-aurora" class="overflow-hidden rounded-[var(--radius-panel)] border border-border">
					<StorefrontHeader brandName="Studio Meridian" variant="editorial" savedCount={5} />
					<div class="p-4">
						<StorefrontHero
							variant="editorial"
							kicker="Preview B · Editorial"
							title="Soft Curated Edit"
							subtitle="Independent dark/light & surface geometry."
							ctaLabel="Open edit"
							disclosure="Demo only — no affiliate tracking."
							onCtaClick={() => toast.info(`Scope B (${previewStyleB}, ${previewModeB})`)}
						/>
					</div>
				</ThemeScope>
			</div>
		</div>
	</div>

	<!-- 2. Interactive Hotspot Collection -->
	<div class="hiai-surface space-y-4 p-5" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div>
				<h3 class="text-base font-bold text-foreground">Interactive Hotspot Collection (<code>./hotspot</code>)</h3>
				<p class="text-xs text-muted-foreground">44×44px pins synced 1:1 with keyboard list, photo-version verification guard, edit mode, and Escape focus return.</p>
			</div>
			<div class="flex flex-wrap items-center gap-2 text-xs">
				<button
					type="button"
					aria-pressed={hotspotEditMode}
					onclick={() => (hotspotEditMode = !hotspotEditMode)}
					class="rounded-[var(--radius-control)] border px-2.5 py-1 font-semibold {hotspotEditMode ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}"
				>{hotspotEditMode ? 'Edit Pins: ON' : 'Edit Pins'}</button>
				<button
					type="button"
					onclick={() => (imageVersion += 1)}
					class="rounded-[var(--radius-control)] border border-border bg-card px-2.5 py-1 font-medium hover:border-warning"
				>Simulate photo update (v{imageVersion + 1})</button>
			</div>
		</div>
		<HotspotImage
			src={SAMPLE_HOTSPOT_SVG}
			alt="Synthetic morning table setup with ceramic kettle, linen napkin, and brass spoon"
			bind:items={hotspotItems}
			{imageVersion}
			{hotspotsVerifiedVersion}
			editable={hotspotEditMode}
			onConfirmPositions={(v) => {
				hotspotsVerifiedVersion = v;
				toast.success(`Positions verified for image v${v}`);
			}}
		/>
	</div>

	<!-- 3. Studio Kit -->
	<div class="hiai-surface space-y-4 p-5" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h3 class="text-base font-bold text-foreground">Studio Kit (<code>./studio</code>)</h3>
			<ViewportSwitcher bind:value={viewport} />
		</div>
		<TemplatePicker
			bind:selectedId={selectedTemplate}
			templates={[
				{ id: 'storefront-editorial', name: 'Editorial Storefront', description: 'Cutout boards & product cards.', version: '1.8.0', kind: 'storefront', variants: ['bold-grid', 'editorial'] },
				{ id: 'directory-local', name: 'Local Directory', description: 'Services, cities & languages.', version: '1.8.0', kind: 'directory', variants: ['list', 'cards'] },
				{ id: 'travel-agency', name: 'Travel Agency', description: 'Itineraries & inquiry flow.', version: '1.8.0', kind: 'travel', variants: ['from', 'on_request'] },
			]}
		/>
		<div class="grid gap-4 lg:grid-cols-3">
			<div class="space-y-3">
				<div class="text-[11px] text-muted-foreground">Drag rows to reorder, or use ↑↓ / Space + Arrows</div>
				<SortableList
					bind:items={sections}
					bind:selectedId={selectedSectionId}
					onToggleVisible={(id) => {
						sections = sections.map((s) => (s.id === id ? { ...s, visible: s.visible === false ? true : false } : s));
					}}
				/>
				<RevisionHistory
					currentRevision={3}
					revisions={[
						{ revision: 3, status: 'published', createdAt: '2026-12-26', note: 'Active release' },
						{ revision: 2, status: 'archived', createdAt: '2026-12-24', note: 'Hero refresh' },
					]}
					onRollback={(r) => toast.info(`Rollback requested to r${r}`)}
				/>
			</div>
			<div class="lg:col-span-2">
				<SectionInspector bind:values={inspectorVals} variants={['bold-grid', 'editorial']} />
			</div>
		</div>
	</div>

	<!-- 4. Discover & Directory Kits -->
	<div class="grid gap-4 lg:grid-cols-2">
		<div class="hiai-surface space-y-4 p-5" data-slot="card">
			<h3 class="text-base font-bold text-foreground">Discover Kit (<code>./discover</code>)</h3>
			<DiscoverCard
				item={{
					id: 'disc-demo',
					title: 'Atelier Nord',
					kind: 'website',
					curationStatus: 'selected',
					summary: 'Editorial showcase with synchronized hotspot list and clean typography.',
					reviewedAt: '2026-12-26',
					originalUrl: 'https://example.com',
					tags: ['storefront', 'editorial'],
				}}
				onOpenReview={(it) => toast.info(`Opening review: ${it.title}`)}
			/>
			<DevicePreviewGallery
				shots={[
					{ device: 'desktop', url: SAMPLE_HOTSPOT_SVG, alt: 'Desktop preview', caption: '1440px board view' },
					{ device: 'phone', url: SAMPLE_HOTSPOT_SVG, alt: 'Phone preview', caption: '390px mobile view' },
				]}
			/>
		</div>

		<div class="hiai-surface space-y-4 p-5" data-slot="card">
			<h3 class="text-base font-bold text-foreground">Directory Kit (<code>./directory</code>)</h3>
			<ActiveFilterChips
				chips={filterChips}
				onRemove={(k) => (filterChips = filterChips.filter((c) => c.key !== k))}
				onResetAll={() => (filterChips = [])}
			/>
			<DirectoryBusinessCard
				entry={{
					id: 'biz-1',
					name: 'Costa Accounting',
					category: 'Accounting',
					city: 'Harbor City',
					region: 'North Coast',
					country: 'PT',
					languages: ['en', 'pt'],
					summary: 'Tax filing & bookkeeping for international founders.',
					contacts: { phone: '+351000000001', website: 'https://example.com' },
					verifiedAt: '2026-12-15',
				}}
			/>
			<DirectoryResourceCard
				entry={{
					id: 'res-1',
					title: 'Atlantic Founders Microgrant',
					resourceType: 'Grant',
					region: 'EU',
					terms: 'Non-dilutive funding for early-stage European product teams.',
					benefitLabel: '€10,000 grant',
					deadlineAt: null,
					intakeStatus: 'rolling',
					sourceName: 'Example Grants Portal',
					sourceUrl: 'https://example.com',
					applyUrl: 'https://example.com/apply',
					verifiedAt: '2026-12-18',
				}}
			/>
		</div>
	</div>

	<!-- 5. Travel Agency Kit -->
	<div class="hiai-surface space-y-4 p-5" data-slot="card">
		<h3 class="text-base font-bold text-foreground">Travel Agency Kit (<code>./travel</code>)</h3>
		<div class="grid gap-4 lg:grid-cols-2">
			<div class="space-y-4">
				<TourCard
					tour={{
						id: 'tour-coast',
						title: 'Southern Coast Slow Escape',
						destination: 'North Coast, Coastal Region',
						durationDays: 5,
						priceLabel: '€890',
						dates: ['2027-03-14', '2027-04-11'],
						inclusions: ['Boutique stays', 'Local guide', 'Morning breakfasts'],
					}}
					onInquire={(tr) => toast.info(`Inquiry selected: ${tr.title}`)}
				/>
				<ItineraryTimeline
					days={[
						{ day: 1, title: 'Arrival & Old Town Walk', summary: 'Check in near the riverfront and evening orientation.' },
						{ day: 2, title: 'Lagoon Boat & Tasting Lunch', summary: 'Guided island crossing and seasonal coastal menu.' },
					]}
				/>
			</div>
			<TourInquiryForm
				tourId="tour-coast"
				tourTitle="Southern Coast Slow Escape"
				whatsappHref="https://wa.me/351000000000"
				onSubmit={async () => {
					toast.success('Tour inquiry accepted (demo)');
					return { receiptRef: 'RCPT-DEMO-101' };
				}}
			/>
		</div>
	</div>

	<div class="text-center text-[11px] text-muted-foreground">
		Total registered surface styles: <strong>{THEME_STYLES.length}</strong> (including <code>chamfer</code>, <code>clay</code>, and <code>wire</code>).
	</div>
</section>
