<!--
  @hiai-gg/hiai-ui/fx — AudioPlayer
  Full-featured theme-aware Audio Player supporting real <audio src="..."> files
  plus an offline gentle Web Audio API ambient synth preview when `src` is omitted.
  Controls: Play/Pause, Stop (reset 00:00), interactive waveform progress bar,
  timecode, Playback Speed (0.5×–2×), Loop toggle, Mute & Volume slider.
-->
<script lang="ts">
	import { onDestroy } from 'svelte';
	import { Play, Pause, Square, Volume2, VolumeX, Repeat, Music } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { isEditableTarget } from '../lib/interactions/keyboard.js';

	const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
	const BAR_HEIGHTS = [28, 52, 76, 40, 88, 62, 95, 48, 70, 35, 82, 58, 92, 44, 68, 32, 74, 54, 86, 42, 66, 38, 78, 50, 84, 60, 46, 72] as const;

	interface Props {
		src?: string;
		title?: string;
		artist?: string;
		cover?: string;
		durationSeconds?: number;
		variant?: 'card' | 'compact';
		loop?: boolean;
		muted?: boolean;
		volume?: number;
		playbackRate?: number;
		class?: string;
	}

	let {
		src,
		title = 'Ambient UI Pulse',
		artist = 'HiAi-UI Offline Synth Demo',
		cover,
		durationSeconds = 24,
		variant = 'card',
		loop = $bindable(true),
		muted = $bindable(false),
		volume = $bindable(0.45),
		playbackRate = $bindable(1),
		class: className = '',
	}: Props = $props();

	let audioEl = $state<HTMLAudioElement | null>(null);
	let playing = $state(false);
	let currentSec = $state(0);
	let durationSec = $state(24);
	$effect(() => {
		if (!src && durationSeconds > 0) durationSec = durationSeconds;
	});

	const progress = $derived(durationSec > 0 ? Math.min(100, (currentSec / durationSec) * 100) : 0);

	// Optional Web Audio API synth preview (never runs until user hits Play, safely guarded for SSR/JSDOM)
	let audioCtx: AudioContext | null = null;
	let masterGain: GainNode | null = null;
	let synthTimer: number | null = null;
	let noteIdx = 0;
	const NOTES = [220, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66];

	function ensureSynth(): boolean {
		if (src || typeof window === 'undefined') return false;
		const Ctx = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
			?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
		if (!Ctx) return false;
		try {
			if (!audioCtx) {
				audioCtx = new Ctx();
				masterGain = audioCtx.createGain();
				masterGain.gain.value = muted ? 0 : volume * 0.12;
				masterGain.connect(audioCtx.destination);
			}
			if (audioCtx.state === 'suspended') {
				void audioCtx.resume().catch(() => {});
			}
			return true;
		} catch {
			return false;
		}
	}

	function triggerTone() {
		if (!audioCtx || !masterGain || muted || !playing) return;
		try {
			const now = audioCtx.currentTime;
			const osc = audioCtx.createOscillator();
			const env = audioCtx.createGain();
			osc.type = 'sine';
			osc.frequency.setValueAtTime(NOTES[noteIdx % NOTES.length] * (playbackRate > 1.3 ? 1.122 : playbackRate < 0.8 ? 0.89 : 1), now);
			env.gain.setValueAtTime(0.001, now);
			env.gain.exponentialRampToValueAtTime(0.8, now + 0.04);
			env.gain.exponentialRampToValueAtTime(0.001, now + 0.45 / playbackRate);
			osc.connect(env);
			env.connect(masterGain);
			osc.start(now);
			osc.stop(now + 0.5 / playbackRate);
			noteIdx++;
		} catch {
			// ignore Web Audio exceptions
		}
	}

	function stopSynthTimer() {
		if (synthTimer !== null && typeof window !== 'undefined') {
			window.clearInterval(synthTimer);
			synthTimer = null;
		}
	}

	$effect(() => {
		if (masterGain && audioCtx) {
			try {
				masterGain.gain.setTargetAtTime(muted ? 0 : volume * 0.12, audioCtx.currentTime, 0.03);
			} catch {
				// ignore
			}
		}
		if (audioEl) {
			audioEl.muted = muted;
			audioEl.volume = Math.max(0, Math.min(1, volume));
			audioEl.playbackRate = playbackRate;
			audioEl.loop = loop;
		}
	});

	$effect(() => {
		if (src || !playing || typeof window === 'undefined') {
			stopSynthTimer();
			return;
		}
		let ticks = 0;
		const stepMs = 100;
		synthTimer = window.setInterval(() => {
			if (!playing) return;
			currentSec += (stepMs / 1000) * playbackRate;
			ticks++;
			if (ticks % Math.max(2, Math.round(5 / playbackRate)) === 0) {
				triggerTone();
			}
			if (currentSec >= durationSec) {
				if (loop) {
					currentSec = 0;
				} else {
					currentSec = durationSec;
					playing = false;
					stopSynthTimer();
				}
			}
		}, stepMs);
		return () => stopSynthTimer();
	});

	onDestroy(() => {
		stopSynthTimer();
		try {
			void audioCtx?.close?.();
		} catch {
			// ignore
		}
	});

	function fmtTime(sec: number): string {
		if (!Number.isFinite(sec) || sec < 0) return '00:00';
		const whole = Math.floor(sec);
		const m = Math.floor(whole / 60);
		const s = whole % 60;
		return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
	}

	function togglePlay() {
		if (!playing && currentSec >= durationSec && durationSec > 0) {
			currentSec = 0;
			if (audioEl) audioEl.currentTime = 0;
		}
		const next = !playing;
		playing = next;
		if (src && audioEl) {
			if (next) void audioEl.play().catch(() => {});
			else audioEl.pause();
		} else if (next) {
			ensureSynth();
			triggerTone();
		}
	}

	function stopAudio() {
		playing = false;
		currentSec = 0;
		stopSynthTimer();
		if (audioEl) {
			audioEl.pause();
			try {
				audioEl.currentTime = 0;
			} catch {
				// ignore
			}
		}
	}

	function cycleSpeed() {
		const idx = SPEEDS.findIndex((s) => Math.abs(s - playbackRate) < 0.01);
		const next = SPEEDS[(idx + 1) % SPEEDS.length];
		playbackRate = next;
		if (audioEl) audioEl.playbackRate = next;
	}

	function seekTo(pct: number) {
		const clamped = Math.max(0, Math.min(100, pct));
		const sec = (clamped / 100) * durationSec;
		currentSec = sec;
		if (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
			audioEl.currentTime = (clamped / 100) * audioEl.duration;
		}
	}

	function toggleMute() {
		muted = !muted;
		if (audioEl) audioEl.muted = muted;
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.isComposing || isEditableTarget(e.target)) return;
		const t = e.target as HTMLElement | null;
		const onButton = t && t !== e.currentTarget && t.closest('button, a');
		if (e.key === ' ' || e.key.toLowerCase() === 'k') {
			if (e.key === ' ' && onButton) return;
			e.preventDefault();
			togglePlay();
		} else if (e.key === 'ArrowRight') {
			e.preventDefault();
			seekTo(progress + 10);
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault();
			seekTo(progress - 10);
		} else if (e.key.toLowerCase() === 'm') {
			e.preventDefault();
			toggleMute();
		}
	}
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
	role="region"
	aria-label="{title} audio player"
	tabindex="0"
	onkeydown={handleKeyDown}
	data-slot="audio-player"
	data-playing={playing ? 'true' : 'false'}
	data-speed={playbackRate}
	data-variant={variant}
	class={cn(
		'hiai-surface flex flex-col gap-3.5 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5',
		variant === 'compact' && 'p-3 gap-2.5',
		className,
	)}
>
	{#if src}
		<audio
			bind:this={audioEl}
			{src}
			{loop}
			{muted}
			preload="metadata"
			onloadedmetadata={() => {
				if (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
					durationSec = audioEl.duration;
				}
			}}
			ontimeupdate={() => {
				if (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
					currentSec = audioEl.currentTime;
				}
			}}
			onplay={() => (playing = true)}
			onpause={() => (playing = false)}
		></audio>
	{/if}

	<!-- Header row -->
	<div class="flex items-center gap-3">
		{#if cover}
			<img src={cover} alt={title} class="h-12 w-12 shrink-0 rounded-[var(--radius-control)] border border-border object-cover" />
		{:else}
			<div
				class="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-primary text-primary-foreground shadow-sm"
				aria-hidden="true"
			>
				<Music class="h-5 w-5 {playing ? 'animate-pulse' : ''}" />
			</div>
		{/if}
		<div class="min-w-0 flex-1">
			<div class="truncate text-sm font-bold text-foreground sm:text-base">{title}</div>
			<div class="truncate text-xs text-muted-foreground">{artist}</div>
		</div>
		<span class="shrink-0 rounded-full bg-accent px-2 py-0.5 font-mono text-[11px] font-semibold text-accent-foreground tabular-nums" data-slot="audio-timecode">
			{fmtTime(currentSec)} / {fmtTime(durationSec)}
		</span>
	</div>

	<!-- Interactive waveform bar -->
	<div
		class="flex h-12 items-center gap-1 rounded-[var(--radius-control)] border border-border bg-muted/40 px-2.5"
		role="group"
		aria-label="Audio waveform seek bar"
	>
		{#each BAR_HEIGHTS as h, idx (idx)}
			{@const barPct = ((idx + 0.5) / BAR_HEIGHTS.length) * 100}
			{@const active = barPct <= progress}
			<button
				type="button"
				onclick={() => seekTo(barPct)}
				aria-label="Seek to {Math.round(barPct)}%"
				class="group flex h-full flex-1 items-center justify-center p-0"
			>
				<span
					class={cn(
						'block w-full rounded-full transition-all duration-150',
						active ? 'bg-primary' : 'bg-foreground/20 group-hover:bg-foreground/40',
					)}
					style="height: {Math.max(18, Math.min(92, h + (playing && active ? ((idx % 3) - 1) * 10 : 0)))}%;"
				></span>
			</button>
		{/each}
	</div>

	<!-- Controls row -->
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={togglePlay}
				aria-label={playing ? 'Pause audio' : 'Play audio'}
				data-slot="audio-play-toggle"
				class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			>
				{#if playing}
					<Pause class="h-4 w-4" aria-hidden="true" />
				{:else}
					<Play class="h-4 w-4 translate-x-px" aria-hidden="true" />
				{/if}
			</button>
			<button
				type="button"
				onclick={stopAudio}
				aria-label="Stop audio"
				data-slot="audio-stop"
				class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			>
				<Square class="h-3.5 w-3.5 fill-current" aria-hidden="true" />
			</button>
			<button
				type="button"
				onclick={cycleSpeed}
				aria-label="Audio speed {playbackRate}x"
				data-slot="audio-speed"
				class="inline-flex h-8 min-w-[46px] items-center justify-center rounded-full border border-border bg-card px-2.5 font-mono text-xs font-bold text-foreground transition-colors hover:border-primary hover:bg-accent"
			>
				{playbackRate}×
			</button>
			<button
				type="button"
				onclick={() => (loop = !loop)}
				aria-pressed={loop}
				aria-label={loop ? 'Disable audio loop' : 'Enable audio loop'}
				class={cn(
					'inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors',
					loop ? 'border-primary bg-accent text-accent-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground',
				)}
			>
				<Repeat class="h-3.5 w-3.5" aria-hidden="true" />
			</button>
		</div>

		<div class="flex items-center gap-2">
			<button
				type="button"
				onclick={toggleMute}
				aria-label={muted ? 'Unmute audio' : 'Mute audio'}
				data-slot="audio-mute"
				class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-muted"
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
				oninput={(e) => {
					const v = Number((e.currentTarget as HTMLInputElement).value);
					volume = v;
					if (v > 0 && muted) muted = false;
					if (v === 0) muted = true;
				}}
				aria-label="Audio volume"
				class="h-1.5 w-20 cursor-pointer appearance-none rounded-full bg-border accent-primary"
			/>
		</div>
	</div>
</div>
