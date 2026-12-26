<!--
  @hiai-gg/hiai-ui/fx — VideoShowcase
  Styled video / ambient reel card with custom Play/Pause, Mute/Unmute, progress scrub,
  and fullscreen controls. When `src` is omitted, renders a sleek zero-network Canvas 2D
  generative motion reel driven by the active theme's --primary and --accent tokens!
-->
<script lang="ts">
	import { Play, Pause, Volume2, VolumeX, Maximize2 } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		src?: string;
		poster?: string;
		title?: string;
		subtitle?: string;
		badge?: string;
		autoplay?: boolean;
		loop?: boolean;
		muted?: boolean;
		class?: string;
	}

	let {
		src,
		poster,
		title = 'Interactive Motion Reel',
		subtitle = 'Theme-reactive Canvas 2D preview — drop any MP4/WebM src for real video.',
		badge = 'LIVE FX',
		autoplay = true,
		loop = true,
		muted = $bindable(true),
		class: className = '',
	}: Props = $props();

	let rootEl = $state<HTMLDivElement | null>(null);
	let videoEl = $state<HTMLVideoElement | null>(null);
	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let playing = $state(true);
	let progress = $state(0);

	function togglePlay() {
		playing = !playing;
		if (videoEl) {
			if (playing) void videoEl.play().catch(() => {});
			else videoEl.pause();
		}
	}

	function toggleMute() {
		muted = !muted;
		if (videoEl) videoEl.muted = muted;
	}

	function toggleFullscreen() {
		if (!rootEl || typeof document === 'undefined') return;
		if (document.fullscreenElement) {
			void document.exitFullscreen?.().catch(() => {});
		} else {
			void rootEl.requestFullscreen?.().catch(() => {});
		}
	}

	function handleScrub(e: Event) {
		const val = Number((e.currentTarget as HTMLInputElement).value);
		progress = val;
		if (videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
			videoEl.currentTime = (val / 100) * videoEl.duration;
		}
	}

	$effect(() => {
		if (src || !canvasEl || typeof window === 'undefined') return;
		const canvas = canvasEl;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let raf = 0;
		let t = 0;
		const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

		const readColor = (varName: string, fallback: string) =>
			getComputedStyle(document.documentElement).getPropertyValue(varName).trim() || fallback;

		const renderFrame = () => {
			const w = canvas.width;
			const h = canvas.height;
			const primary = readColor('--primary', '#127d77');
			const bg = readColor('--background', '#0f172a');
			const fg = readColor('--foreground', '#f8fafc');
			const violet = readColor('--violet', '#8b5cf6');

			ctx.clearRect(0, 0, w, h);
			const grad = ctx.createLinearGradient(0, 0, w, h);
			grad.addColorStop(0, bg);
			grad.addColorStop(1, '#09090f');
			ctx.fillStyle = grad;
			ctx.fillRect(0, 0, w, h);

			// Ambient glowing orbs reacting to active theme palette
			const orbs = [
				{ x: 0.25 + Math.sin(t * 0.7) * 0.14, y: 0.4 + Math.cos(t * 0.5) * 0.16, r: 0.46, color: primary },
				{ x: 0.72 + Math.cos(t * 0.6) * 0.15, y: 0.52 + Math.sin(t * 0.8) * 0.18, r: 0.42, color: violet },
				{ x: 0.5 + Math.sin(t * 0.9 + 1) * 0.2, y: 0.78 + Math.cos(t * 0.65) * 0.12, r: 0.34, color: primary },
			];
			ctx.save();
			ctx.globalAlpha = 0.55;
			for (const o of orbs) {
				const rg = ctx.createRadialGradient(o.x * w, o.y * h, 0, o.x * w, o.y * h, o.r * w);
				rg.addColorStop(0, o.color);
				rg.addColorStop(1, 'transparent');
				ctx.fillStyle = rg;
				ctx.fillRect(0, 0, w, h);
			}
			ctx.restore();

			// Crisp perspective wave grid lines
			ctx.save();
			ctx.strokeStyle = fg;
			ctx.globalAlpha = 0.16;
			ctx.lineWidth = 1.5;
			for (let i = 0; i < 6; i++) {
				ctx.beginPath();
				for (let x = 0; x <= w; x += 24) {
					const y = h * 0.55 + Math.sin(x * 0.012 + t * 1.4 + i * 0.65) * (22 + i * 7) + (i - 2.5) * 18;
					if (x === 0) ctx.moveTo(x, y);
					else ctx.lineTo(x, y);
				}
				ctx.stroke();
			}
			ctx.restore();

			if (playing && !reduced) {
				t += 0.025;
				progress = ((t * 4.2) % 100);
				raf = requestAnimationFrame(renderFrame);
			}
		};

		playing = autoplay && !reduced;
		renderFrame();
		return () => cancelAnimationFrame(raf);
	});
</script>

<div
	bind:this={rootEl}
	data-slot="video-showcase"
	class={cn(
		'group relative aspect-video w-full overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)] bg-black shadow-lg',
		className,
	)}
>
	{#if src}
		<video
			bind:this={videoEl}
			{src}
			{poster}
			{autoplay}
			{loop}
			{muted}
			playsinline
			ontimeupdate={() => {
				if (videoEl && videoEl.duration > 0) {
					progress = (videoEl.currentTime / videoEl.duration) * 100;
				}
			}}
			class="h-full w-full object-cover"
		></video>
	{:else}
		<canvas bind:this={canvasEl} width={800} height={450} class="h-full w-full object-cover"></canvas>
	{/if}

	<!-- Scrim & centered title -->
	<div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/30"></div>

	<div class="pointer-events-none absolute left-4 top-4 flex items-center gap-2">
		<span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
			<span class="h-1.5 w-1.5 rounded-full {playing ? 'animate-pulse bg-emerald-400' : 'bg-white/60'}"></span>
			{badge}
		</span>
	</div>

	<div class="pointer-events-none absolute inset-x-4 bottom-14 space-y-1 text-white sm:inset-x-6">
		<h3 class="text-lg font-extrabold tracking-tight drop-shadow sm:text-2xl">{title}</h3>
		<p class="max-w-lg text-xs text-white/80 sm:text-sm">{subtitle}</p>
	</div>

	<!-- Control bar -->
	<div class="absolute inset-x-0 bottom-0 flex items-center gap-2.5 px-3 py-2.5 sm:px-4">
		<button
			type="button"
			onclick={togglePlay}
			aria-label={playing ? 'Pause video' : 'Play video'}
			data-slot="video-play-toggle"
			class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors hover:bg-white/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
		>
			{#if playing}
				<Pause class="h-4 w-4" aria-hidden="true" />
			{:else}
				<Play class="h-4 w-4 translate-x-px" aria-hidden="true" />
			{/if}
		</button>

		<input
			type="range"
			min="0"
			max="100"
			step="0.5"
			value={progress}
			oninput={handleScrub}
			aria-label="Video progress"
			class="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/30 accent-white"
		/>

		<button
			type="button"
			onclick={toggleMute}
			aria-label={muted ? 'Unmute video' : 'Mute video'}
			class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
		>
			{#if muted}
				<VolumeX class="h-4 w-4" aria-hidden="true" />
			{:else}
				<Volume2 class="h-4 w-4" aria-hidden="true" />
			{/if}
		</button>

		<button
			type="button"
			onclick={toggleFullscreen}
			aria-label="Toggle fullscreen"
			class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
		>
			<Maximize2 class="h-4 w-4" aria-hidden="true" />
		</button>
	</div>
</div>
