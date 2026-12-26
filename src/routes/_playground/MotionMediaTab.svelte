<script lang="ts">
	import { ParallaxBand, Reveal, ScrollScene, Tilt3dCard, MarqueeStrip } from '../../motion/index.js';
	import { VideoShowcase, AudioPlayer } from '../../fx/index.js';
	import { Button } from '../../components/ui/button/index.js';

	interface Props {
		showNoise: boolean;
		onToggleNoise: () => void;
	}

	let { showNoise, onToggleNoise }: Props = $props();

	const SCROLL_PRESETS = [
		{ preset: 'fade-up' as const, label: 'fade-up', desc: 'Smooth vertical rise tied to viewport entry.' },
		{ preset: 'scale-in' as const, label: 'scale-in', desc: 'Subtle optical zoom from 92% to crisp 100%.' },
		{ preset: 'clip-reveal' as const, label: 'clip-reveal', desc: 'Geometric inset curtain wipe on compositor.' },
		{ preset: 'cinematic-zoom' as const, label: 'cinematic-zoom', desc: '3D perspective tilt settles flat as you scroll.' },
	];
</script>

<section id="motion-media" class="scroll-mt-24 space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div class="space-y-0.5">
			<h2 class="text-xl font-bold text-foreground sm:text-2xl">Motion, Parallax &amp; Scroll Video FX</h2>
			<p class="text-xs text-muted-foreground sm:text-sm">
				Native CSS Scroll-Driven Animations (<code>view-timeline</code>), multi-layer parallax, scroll-scrubbed reels, 3D tilt cards, and keyboard-operable video &amp; audio players.
			</p>
		</div>
		<Button size="sm" variant="outline" aria-pressed={showNoise} onclick={onToggleNoise}>
			{showNoise ? 'Hide Film Grain FX' : 'Toggle Film Grain FX'}
		</Button>
	</div>

	<MarqueeStrip
		items={[
			'Liquid Glass',
			'Mech Chamfer',
			'Clay Morph',
			'Blueprint Wire',
			'Cyber Neon',
			'38 Palettes',
			'Circular Autoplay',
			'Scroll Video FX',
			'DocsMint.com Editor',
			'Touch & Keyboard Ready',
		]}
		speed={22}
	/>

	<ParallaxBand depth="deep" class="p-8 sm:p-12">
		<div class="mx-auto max-w-2xl space-y-3 text-center">
			<span class="inline-flex rounded-full border border-border bg-card/75 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary backdrop-blur-md">
				3-Layer Native ParallaxBand · Deep
			</span>
			<h3 class="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
				Depth that reacts to your scroll &amp; active palette
			</h3>
			<p class="text-sm text-muted-foreground">
				Background aurora, midground floating geometry, and foreground typography shift at independent rates via native CSS <code>view-timeline</code> (zero scroll-jank).
			</p>
		</div>
	</ParallaxBand>

	<!-- Scroll-driven Reveal Preset Gallery -->
	<div class="space-y-3">
		<div class="flex items-center justify-between">
			<h3 class="text-sm font-bold uppercase tracking-wider text-muted-foreground">Scroll-Driven Reveal Presets</h3>
			<span class="font-mono text-[11px] text-primary">mode="scroll-driven"</span>
		</div>
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each SCROLL_PRESETS as sp (sp.preset)}
				<Reveal mode="scroll-driven" preset={sp.preset}>
					<div class="hiai-surface h-full space-y-2 p-4">
						<span class="inline-flex rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] font-bold text-accent-foreground">
							{sp.label}
						</span>
						<div class="text-sm font-bold text-foreground">Scroll Entry FX</div>
						<p class="text-xs leading-relaxed text-muted-foreground">{sp.desc}</p>
					</div>
				</Reveal>
			{/each}
		</div>
	</div>

	<!-- Scroll-Scrubbed Video / Canvas Scene -->
	<ScrollScene
		badge="INTERACTIVE SCROLL VIDEO"
		title="Scroll-scrubbed frame timeline & milestone reveal"
		subtitle="Attach any MP4/WebM `videoSrc` to scrub real frames on scroll, or run this built-in zero-network Canvas 2D reel."
	/>

	<div class="grid gap-4 md:grid-cols-3">
		<Tilt3dCard>
			<div class="space-y-2">
				<div class="text-xs font-bold uppercase tracking-wider text-primary">Tilt3dCard · 01</div>
				<h3 class="text-lg font-extrabold text-foreground">Interactive Glare</h3>
				<p class="text-xs leading-relaxed text-muted-foreground">Move your cursor across this card for smooth perspective tilt and dynamic specular light reflection.</p>
			</div>
		</Tilt3dCard>
		<Tilt3dCard>
			<div class="space-y-2">
				<div class="text-xs font-bold uppercase tracking-wider text-primary">Tilt3dCard · 02</div>
				<h3 class="text-lg font-extrabold text-foreground">Theme-Reactive</h3>
				<p class="text-xs leading-relaxed text-muted-foreground">Automatically inherits <code>--surface-bg</code>, <code>--surface-border</code>, and <code>--surface-shadow</code> from all 11 styles.</p>
			</div>
		</Tilt3dCard>
		<Tilt3dCard>
			<div class="space-y-2">
				<div class="text-xs font-bold uppercase tracking-wider text-primary">Tilt3dCard · 03</div>
				<h3 class="text-lg font-extrabold text-foreground">Keyboard Media</h3>
				<p class="text-xs leading-relaxed text-muted-foreground">Focus VideoShowcase or AudioPlayer and press <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">Space</kbd> / <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">K</kbd>, <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">←/→</kbd>, or <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">M</kbd>.</p>
			</div>
		</Tilt3dCard>
	</div>

	<div class="grid gap-4 lg:grid-cols-12 lg:items-stretch">
		<div class="lg:col-span-7">
			<VideoShowcase
				title="HiAi-UI Theme-Reactive Reel"
				subtitle="Play/Pause, Stop (00:00), Speed (0.5×–2×), Loop, Volume, Scrub & Keyboard controls."
				badge="LIVE FX"
				autoplay={false}
			/>
		</div>
		<div class="flex flex-col justify-center lg:col-span-5">
			<AudioPlayer
				title="Ambient UI Pulse"
				artist="HiAi-UI Offline Synth Demo · Play · Stop · Speed · Volume"
				durationSeconds={24}
				class="h-full justify-between"
			/>
		</div>
	</div>
</section>
