<!--
  @hiai-gg/hiai-ui/motion — ScrollScene
  Cinematic scroll-scrubbed element & video/canvas showcase.
  Scrubs either a real `<video src={videoSrc}>` OR a zero-network Canvas 2D
  theme-reactive product reel as the user scrolls past, while gently un-tilting
  the frame and revealing scroll-synced milestone callouts.
  Respects `prefers-reduced-motion` (defaults to calm resting progress 0.75).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	export interface ScrollSceneHighlight {
		at: number; // normalized 0..1
		label: string;
		detail: string;
	}

	interface Props {
		badge?: string;
		title: string;
		subtitle?: string;
		videoSrc?: string;
		poster?: string;
		highlights?: ReadonlyArray<ScrollSceneHighlight>;
		children?: Snippet<[number]>;
		class?: string;
	}

	const DEFAULT_HIGHLIGHTS: ReadonlyArray<ScrollSceneHighlight> = [
		{ at: 0.12, label: '01 · Entry', detail: 'Perspective un-tilts as the scene enters the viewport.' },
		{ at: 0.45, label: '02 · Scrub', detail: 'Video/Canvas frames & waves track exact scroll depth.' },
		{ at: 0.78, label: '03 · Lock-In', detail: 'Full scale settles flat with sharp contrast & zero jitter.' },
	];

	let {
		badge = 'SCROLL VIDEO FX',
		title,
		subtitle = 'Scroll this section to scrub every frame, perspective angle, and milestone in real time.',
		videoSrc,
		poster,
		highlights = DEFAULT_HIGHLIGHTS,
		children,
		class: className = '',
	}: Props = $props();

	let rootEl = $state<HTMLElement | null>(null);
	let videoEl = $state<HTMLVideoElement | null>(null);
	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let progress = $state(0.75);
	let reducedMotion = $state(false);

	function clamp01(n: number): number {
		return Math.max(0, Math.min(1, n));
	}

	function drawCanvas(p: number) {
		if (!canvasEl || typeof window === 'undefined') return;
		let ctx: CanvasRenderingContext2D | null = null;
		try {
			ctx = canvasEl.getContext('2d');
		} catch {
			return;
		}
		if (!ctx) return;

		const w = canvasEl.width;
		const h = canvasEl.height;
		const styles = getComputedStyle(canvasEl);
		const primary = styles.getPropertyValue('--primary').trim() || '#127d77';
		const accent = styles.getPropertyValue('--accent').trim() || '#d7f3ef';

		ctx.clearRect(0, 0, w, h);

		// Deep theme-aware gradient backdrop
		const bg = ctx.createLinearGradient(0, 0, w, h);
		bg.addColorStop(0, '#0b1220');
		bg.addColorStop(0.55, '#132038');
		bg.addColorStop(1, '#09111c');
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, w, h);

		// Ambient glowing orb tracking scroll
		const orbX = w * (0.2 + p * 0.62);
		const orbY = h * (0.65 - Math.sin(p * Math.PI) * 0.34);
		const orbGrad = ctx.createRadialGradient(orbX, orbY, 8, orbX, orbY, w * 0.34);
		orbGrad.addColorStop(0, primary);
		orbGrad.addColorStop(1, 'rgba(18, 125, 119, 0)');
		ctx.globalAlpha = 0.55;
		ctx.fillStyle = orbGrad;
		ctx.fillRect(0, 0, w, h);
		ctx.globalAlpha = 1;

		// Subtle scrolling perspective grid lines
		ctx.strokeStyle = 'rgba(255,255,255,0.08)';
		ctx.lineWidth = 1;
		const gridOffset = (p * 60) % 40;
		for (let x = -40 + gridOffset; x < w + 40; x += 40) {
			ctx.beginPath();
			ctx.moveTo(x, 0);
			ctx.lineTo(x, h);
			ctx.stroke();
		}

		// Two morphing sine waves driven strictly by scroll progress
		const drawWave = (amp: number, freq: number, phase: number, alpha: number, color: string) => {
			ctx!.beginPath();
			ctx!.strokeStyle = color;
			ctx!.lineWidth = 3;
			ctx!.globalAlpha = alpha;
			for (let x = 0; x <= w; x += 6) {
				const nx = x / w;
				const y = h * 0.54 + Math.sin(nx * Math.PI * freq + phase) * amp * (0.5 + p * 0.6);
				if (x === 0) ctx!.moveTo(x, y);
				else ctx!.lineTo(x, y);
			}
			ctx!.stroke();
			ctx!.globalAlpha = 1;
		};
		drawWave(34, 2.8, p * Math.PI * 3, 0.9, primary);
		drawWave(22, 4.1, -p * Math.PI * 2.2 + 1.1, 0.55, accent);

		// Center scrub progress ring
		const cx = w / 2;
		const cy = h * 0.46;
		const radius = Math.min(w, h) * 0.19;
		ctx.beginPath();
		ctx.arc(cx, cy, radius, 0, Math.PI * 2);
		ctx.strokeStyle = 'rgba(255,255,255,0.16)';
		ctx.lineWidth = 6;
		ctx.stroke();

		ctx.beginPath();
		ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
		ctx.strokeStyle = primary;
		ctx.lineWidth = 6;
		ctx.lineCap = 'round';
		ctx.stroke();

		// Orbiting bead on the ring
		const angle = -Math.PI / 2 + Math.PI * 2 * p;
		const bx = cx + Math.cos(angle) * radius;
		const by = cy + Math.sin(angle) * radius;
		ctx.beginPath();
		ctx.arc(bx, by, 7, 0, Math.PI * 2);
		ctx.fillStyle = '#ffffff';
		ctx.fill();

		// Frame counter text
		ctx.fillStyle = '#ffffff';
		ctx.font = '700 28px ui-monospace, SFMono-Regular, Menlo, monospace';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(`${Math.round(p * 100)}%`, cx, cy - 6);
		ctx.fillStyle = 'rgba(255,255,255,0.72)';
		ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
		ctx.fillText(`FRAME ${String(Math.round(p * 120)).padStart(3, '0')} / 120`, cx, cy + 20);
	}

	function syncVideo(p: number) {
		if (!videoEl || !Number.isFinite(videoEl.duration) || videoEl.duration <= 0) return;
		const target = p * videoEl.duration;
		if (Math.abs(videoEl.currentTime - target) > 0.02) {
			try {
				videoEl.currentTime = target;
			} catch {
				// ignore seek errors before metadata is loaded
			}
		}
	}

	$effect(() => {
		if (typeof window === 'undefined' || !rootEl) return;
		const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
		reducedMotion = Boolean(mq?.matches);
		if (reducedMotion) {
			progress = 0.78;
			drawCanvas(progress);
			return;
		}

		let raf = 0;
		let active = true;
		const update = () => {
			if (!rootEl) return;
			const rect = rootEl.getBoundingClientRect();
			const vh = window.innerHeight || 900;
			const start = vh * 0.92;
			const end = vh * 0.16;
			const next = clamp01((start - rect.top) / Math.max(1, start - end));
			progress = Math.round(next * 1000) / 1000;
			if (videoSrc) syncVideo(progress);
			else drawCanvas(progress);
		};
		const onScroll = () => {
			if (!active) return;
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(update);
		};
		const io =
			typeof IntersectionObserver !== 'undefined'
				? new IntersectionObserver(
						(entries) => {
							active = entries.some((e) => e.isIntersecting);
							if (active) update();
						},
						{ rootMargin: '180px 0px 180px 0px' },
					)
				: null;
		io?.observe(rootEl);
		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });
		return () => {
			io?.disconnect();
			cancelAnimationFrame(raf);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});

	const tiltX = $derived(reducedMotion ? 0 : (1 - progress) * 10);
	const scaleVal = $derived(reducedMotion ? 1 : 0.92 + progress * 0.08);
	const pct = $derived(Math.round(progress * 100));
</script>

<section
	bind:this={rootEl}
	data-slot="scroll-scene"
	data-progress={progress.toFixed(3)}
	class={cn('hiai-surface space-y-5 overflow-hidden p-5 sm:p-7', className)}
>
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div class="max-w-2xl space-y-1.5">
			<span class="inline-flex rounded-full bg-accent px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-accent-foreground">
				{badge}
			</span>
			<h3 class="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">{title}</h3>
			<p class="text-xs text-muted-foreground sm:text-sm">{subtitle}</p>
		</div>
		<div class="flex items-center gap-2 font-mono text-xs text-muted-foreground tabular-nums">
			<span>Scroll</span>
			<span class="rounded-full bg-primary/15 px-2.5 py-0.5 font-bold text-primary">{pct}%</span>
		</div>
	</div>

	<!-- Scroll-scrubbed Stage -->
	<div
		class="relative overflow-hidden rounded-[var(--radius-panel)] border border-border bg-slate-950 shadow-xl will-change-transform"
		style="transform: perspective(1100px) rotateX({tiltX.toFixed(2)}deg) scale({scaleVal.toFixed(3)}); transform-origin: center bottom;"
	>
		{#if videoSrc}
			<video
				bind:this={videoEl}
				src={videoSrc}
				{poster}
				muted
				playsinline
				preload="metadata"
				class="aspect-[16/8] w-full object-cover"
			>
				<track kind="captions" />
			</video>
		{:else}
			<canvas
				bind:this={canvasEl}
				width={960}
				height={380}
				class="block aspect-[16/6.5] w-full"
				aria-label={`Scroll-scrubbed motion reel at ${pct}%`}
			></canvas>
		{/if}

		<!-- Bottom Scrubber Bar -->
		<div class="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-6">
			<div class="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
				<div
					class="h-full rounded-full bg-primary transition-[width] duration-75"
					style="width: {pct}%;"
				></div>
			</div>
		</div>
	</div>

	<!-- Scroll-synced Milestone Callouts -->
	{#if highlights.length > 0}
		<div class="grid gap-3 sm:grid-cols-3">
			{#each highlights as hl (hl.label)}
				{@const unlocked = progress >= hl.at}
				<div
					data-unlocked={unlocked ? 'true' : 'false'}
					class={cn(
						'rounded-[var(--radius-control)] border p-3.5 transition-[opacity,transform,border-color,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
						unlocked
							? 'translate-y-0 border-primary/50 bg-accent/45 opacity-100'
							: 'translate-y-2 border-border bg-muted/30 opacity-55',
					)}
				>
					<div class="font-mono text-[10px] font-bold uppercase tracking-wider text-primary">{hl.label}</div>
					<p class="mt-1 text-xs leading-relaxed text-foreground">{hl.detail}</p>
				</div>
			{/each}
		</div>
	{/if}

	{#if children}
		{@render children(progress)}
	{/if}
</section>
