<!--
  @hiai-gg/hiai-ui/fx — VideoShowcase
  Styled video / ambient reel player with working Play/Pause, explicit Stop (reset to 00:00),
  Playback Speed selector (0.5×–2×), Loop toggle, Mute + Volume slider, seekable scrub bar,
  timecode display, and fullscreen control.
  When `src` is omitted, drives a theme-reactive Canvas 2D generative motion reel offline.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Play, Pause, Square, Volume2, VolumeX, Maximize2, Repeat } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { isEditableTarget } from '../lib/interactions/keyboard.js';

	const SPEEDS = [0.5, 1, 1.25, 1.5, 2] as const;
	const SYNTH_DURATION_SEC = 30;

	interface Props {
		src?: string;
		poster?: string;
		title?: string;
		subtitle?: string;
		badge?: string;
		autoplay?: boolean;
		loop?: boolean;
		muted?: boolean;
		volume?: number;
		playbackRate?: number;
		class?: string;
	}

	let {
		src,
		poster,
		title = 'Interactive Motion Reel',
		subtitle = 'Theme-reactive Canvas 2D preview — drop any MP4/WebM src for real video.',
		badge = 'LIVE FX',
		autoplay = true,
		loop = $bindable(true),
		muted = $bindable(true),
		volume = $bindable(0.8),
		playbackRate = $bindable(1),
		class: className = '',
	}: Props = $props();

	let rootEl = $state<HTMLDivElement | null>(null);
	let videoEl = $state<HTMLVideoElement | null>(null);
	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let playing = $state(false);
	let progress = $state(0);
	let currentSec = $state(0);
	let durationSec = $state(SYNTH_DURATION_SEC);

	// Non-reactive animation clock for Canvas 2D mode
	let canvasTime = 0;
	let lastTs = 0;

	function fmtTime(sec: number): string {
		if (!Number.isFinite(sec) || sec < 0) return '00:00';
		const whole = Math.floor(sec);
		const m = Math.floor(whole / 60);
		const s = whole % 60;
		return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
	}

	function drawCanvasFrame() {
		if (src || !canvasEl || typeof window === 'undefined') return;
		const ctx = canvasEl.getContext('2d');
		if (!ctx) return;

		const w = canvasEl.width;
		const h = canvasEl.height;
		const cs = getComputedStyle(document.documentElement);
		const primary = cs.getPropertyValue('--primary').trim() || '#127d77';
		const bg = cs.getPropertyValue('--background').trim() || '#0f172a';
		const fg = cs.getPropertyValue('--foreground').trim() || '#f8fafc';
		const violet = cs.getPropertyValue('--violet').trim() || '#8b5cf6';

		ctx.clearRect(0, 0, w, h);
		const grad = ctx.createLinearGradient(0, 0, w, h);
		grad.addColorStop(0, bg);
		grad.addColorStop(1, '#09090f');
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, w, h);

		const t = canvasTime;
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

		ctx.save();
		ctx.strokeStyle = fg;
		ctx.globalAlpha = 0.18;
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
	}

	onMount(() => {
		const reduced =
			typeof window !== 'undefined' &&
			Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
		playing = Boolean(autoplay && !reduced);
		if (!src) {
			drawCanvasFrame();
		}
	});

	// Sync HTMLVideoElement properties cleanly
	$effect(() => {
		if (!videoEl) return;
		videoEl.muted = muted;
		videoEl.volume = Math.max(0, Math.min(1, volume));
		videoEl.playbackRate = playbackRate;
		videoEl.loop = loop;
	});

	// Canvas animation loop — never resets `playing` back to true!
	$effect(() => {
		if (src || typeof window === 'undefined' || !canvasEl) return;
		if (!playing) {
			drawCanvasFrame();
			return;
		}
		const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
		if (reduced) {
			drawCanvasFrame();
			return;
		}
		let raf = 0;
		lastTs = performance.now();

		const tick = (now: number) => {
			if (!playing) return;
			const dt = Math.min(0.1, (now - lastTs) / 1000);
			lastTs = now;
			canvasTime += dt * playbackRate;
			if (canvasTime >= durationSec) {
				if (loop) {
					canvasTime = canvasTime % durationSec;
				} else {
					canvasTime = durationSec;
					currentSec = durationSec;
					progress = 100;
					playing = false;
					drawCanvasFrame();
					return;
				}
			}
			currentSec = canvasTime;
			progress = (canvasTime / durationSec) * 100;
			drawCanvasFrame();
			raf = requestAnimationFrame(tick);
		};

		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});

	function togglePlay() {
		if (!playing && currentSec >= durationSec && durationSec > 0) {
			canvasTime = 0;
			currentSec = 0;
			progress = 0;
			if (videoEl) videoEl.currentTime = 0;
		}
		const next = !playing;
		playing = next;
		if (videoEl) {
			if (next) void videoEl.play().catch(() => {});
			else videoEl.pause();
		}
	}

	function stopPlayback() {
		playing = false;
		canvasTime = 0;
		currentSec = 0;
		progress = 0;
		if (videoEl) {
			videoEl.pause();
			try {
				videoEl.currentTime = 0;
			} catch {
				// ignore unseekable state
			}
		}
		drawCanvasFrame();
	}

	function cycleSpeed() {
		const idx = SPEEDS.findIndex((s) => Math.abs(s - playbackRate) < 0.01);
		const next = SPEEDS[(idx + 1) % SPEEDS.length];
		playbackRate = next;
		if (videoEl) videoEl.playbackRate = next;
	}

	function toggleMute() {
		muted = !muted;
		if (videoEl) videoEl.muted = muted;
	}

	function handleVolume(e: Event) {
		const v = Number((e.currentTarget as HTMLInputElement).value);
		volume = v;
		if (v > 0 && muted) muted = false;
		if (v === 0) muted = true;
		if (videoEl) {
			videoEl.volume = v;
			videoEl.muted = muted;
		}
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
		const val = Math.max(0, Math.min(100, Number((e.currentTarget as HTMLInputElement).value)));
		progress = val;
		const targetSec = (val / 100) * durationSec;
		currentSec = targetSec;
		canvasTime = targetSec;
		if (videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
			videoEl.currentTime = (val / 100) * videoEl.duration;
		} else {
			drawCanvasFrame();
		}
	}

	function seekBy(deltaSec: number) {
		const nextSec = Math.max(0, Math.min(durationSec, currentSec + deltaSec));
		currentSec = nextSec;
		canvasTime = nextSec;
		progress = durationSec > 0 ? (nextSec / durationSec) * 100 : 0;
		if (videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
			videoEl.currentTime = Math.max(0, Math.min(videoEl.duration, videoEl.currentTime + deltaSec));
		} else {
			drawCanvasFrame();
		}
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.isComposing || isEditableTarget(e.target)) return;
		const t = e.target as HTMLElement | null;
		const onButton = t && t !== rootEl && t.closest('button, a');
		if (e.key === ' ' || e.key.toLowerCase() === 'k') {
			if (e.key === ' ' && onButton) return;
			e.preventDefault();
			togglePlay();
		} else if (e.key === 'ArrowRight') {
			e.preventDefault();
			seekBy(5);
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault();
			seekBy(-5);
		} else if (e.key.toLowerCase() === 'm') {
			e.preventDefault();
			toggleMute();
		}
	}
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
	bind:this={rootEl}
	role="region"
	aria-label={title}
	tabindex="0"
	onkeydown={handleKeyDown}
	data-slot="video-showcase"
	data-playing={playing ? 'true' : 'false'}
	data-speed={playbackRate}
	class={cn(
		'group relative aspect-video w-full overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)] bg-black shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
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
			onloadedmetadata={() => {
				if (videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
					durationSec = videoEl.duration;
				}
			}}
			ontimeupdate={() => {
				if (videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
					currentSec = videoEl.currentTime;
					progress = (videoEl.currentTime / videoEl.duration) * 100;
				}
			}}
			onplay={() => (playing = true)}
			onpause={() => (playing = false)}
			class="h-full w-full object-cover"
		></video>
	{:else}
		<canvas bind:this={canvasEl} width={800} height={450} class="h-full w-full object-cover"></canvas>
	{/if}

	<div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/30"></div>

	<div class="pointer-events-none absolute left-4 top-4 flex items-center gap-2">
		<span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
			<span class="h-1.5 w-1.5 rounded-full {playing ? 'animate-pulse bg-emerald-400' : 'bg-amber-300'}"></span>
			{playing ? badge : 'PAUSED'}
		</span>
		<span class="rounded-full bg-black/40 px-2 py-0.5 font-mono text-[10px] font-semibold text-white/90 backdrop-blur-md tabular-nums">
			{playbackRate}×
		</span>
	</div>

	<div class="pointer-events-none absolute inset-x-4 bottom-16 space-y-1 text-white sm:inset-x-6">
		<h3 class="text-lg font-extrabold tracking-tight drop-shadow sm:text-2xl">{title}</h3>
		<p class="max-w-lg text-xs text-white/80 sm:text-sm">{subtitle}</p>
	</div>

	<!-- Control bar -->
	<div class="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-2 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-4 sm:flex-nowrap sm:px-4">
		<button
			type="button"
			onclick={togglePlay}
			aria-label={playing ? 'Pause video' : 'Play video'}
			data-slot="video-play-toggle"
			class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-md transition-colors hover:bg-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-9 sm:w-9"
		>
			{#if playing}
				<Pause class="h-4 w-4" aria-hidden="true" />
			{:else}
				<Play class="h-4 w-4 translate-x-px" aria-hidden="true" />
			{/if}
		</button>

		<button
			type="button"
			onclick={stopPlayback}
			aria-label="Stop video"
			data-slot="video-stop"
			class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
		>
			<Square class="h-3.5 w-3.5 fill-current" aria-hidden="true" />
		</button>

		<span class="hidden shrink-0 font-mono text-[11px] text-white/90 tabular-nums sm:inline" data-slot="video-timecode">
			{fmtTime(currentSec)} / {fmtTime(durationSec)}
		</span>

		<input
			type="range"
			min="0"
			max="100"
			step="0.2"
			value={progress}
			oninput={handleScrub}
			aria-label="Video progress"
			data-slot="video-scrub"
			class="h-1.5 min-w-[80px] flex-1 cursor-pointer appearance-none rounded-full bg-white/30 accent-white"
		/>

		<button
			type="button"
			onclick={cycleSpeed}
			aria-label="Playback speed {playbackRate}x"
			data-slot="video-speed"
			class="inline-flex h-8 min-w-[44px] shrink-0 items-center justify-center rounded-full bg-white/15 px-2 font-mono text-[11px] font-bold text-white backdrop-blur-md transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
		>
			{playbackRate}×
		</button>

		<button
			type="button"
			onclick={() => (loop = !loop)}
			aria-pressed={loop}
			aria-label={loop ? 'Disable loop' : 'Enable loop'}
			class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full backdrop-blur-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white {loop ? 'bg-white/30 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'}"
		>
			<Repeat class="h-3.5 w-3.5" aria-hidden="true" />
		</button>

		<div class="flex shrink-0 items-center gap-1.5">
			<button
				type="button"
				onclick={toggleMute}
				aria-label={muted ? 'Unmute video' : 'Mute video'}
				data-slot="video-mute"
				class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
			>
				{#if muted || volume === 0}
					<VolumeX class="h-4 w-4" aria-hidden="true" />
				{:else}
					<Volume2 class="h-4 w-4" aria-hidden="true" />
				{/if}
			</button>
			<input
				type="range"
				min="0"
				max="1"
				step="0.05"
				value={muted ? 0 : volume}
				oninput={handleVolume}
				aria-label="Volume"
				class="hidden h-1 w-14 cursor-pointer appearance-none rounded-full bg-white/30 accent-white md:block"
			/>
		</div>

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
