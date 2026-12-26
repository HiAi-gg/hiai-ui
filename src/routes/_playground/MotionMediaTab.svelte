<script lang="ts">
	import { ParallaxBand, Tilt3dCard, MarqueeStrip } from '../../motion/index.js';
	import { VideoShowcase, AudioPlayer } from '../../fx/index.js';
	import { Button } from '../../components/ui/button/index.js';

	interface Props {
		showNoise: boolean;
		onToggleNoise: () => void;
	}

	let { showNoise, onToggleNoise }: Props = $props();
</script>

<section id="motion-media" class="scroll-mt-24 space-y-5">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div class="space-y-0.5">
			<h2 class="text-xl font-bold text-foreground sm:text-2xl">Motion, Parallax &amp; Media Players</h2>
			<p class="text-xs text-muted-foreground sm:text-sm">
				Scroll-driven parallax, pointer 3D tilt cards, infinite marquee, film-grain overlay, and keyboard-operable video &amp; audio players (all <code>prefers-reduced-motion</code> safe).
			</p>
		</div>
		<Button size="sm" variant="outline" aria-pressed={showNoise} onclick={onToggleNoise}>
			{showNoise ? 'Hide Film Grain FX' : 'Toggle Film Grain FX'}
		</Button>
	</div>

	<MarqueeStrip
		items={[
			'Liquid Glass',
			'Cyber Neon',
			'Pop 3D',
			'Brutal Ink',
			'38 Palettes',
			'13 Fonts',
			'Universal Carousels',
			'DocsMint Editor',
			'7 Emoji Packs',
			'Touch & Keyboard Ready',
		]}
		speed={22}
	/>

	<ParallaxBand speed={44} class="p-6 sm:p-10">
		<div class="mx-auto max-w-2xl space-y-3 text-center">
			<span class="inline-flex rounded-full border border-border bg-card/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary backdrop-blur-md">
				Scroll-linked ParallaxBand
			</span>
			<h3 class="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
				Depth that reacts to your scroll &amp; active palette
			</h3>
			<p class="text-sm text-muted-foreground">
				GPU-composited <code>translate3d</code> layers blend seamlessly with Liquid Glass, Cyber Neon, and all 76 dual-mode color schemes.
			</p>
		</div>
	</ParallaxBand>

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
