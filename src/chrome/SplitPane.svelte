<!--
  @hiai-gg/hiai-ui/chrome — SplitPane
  Resizable horizontal or vertical split view absorbed from HiAi-Observe.
  Supports pointer drag divider, keyboard arrow resize, and double-click reset to 50%.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		direction?: 'horizontal' | 'vertical';
		ratio?: number;
		min?: number;
		max?: number;
		/** Stack horizontal panes vertically on narrow mobile viewports (<768px). */
		stackOnMobile?: boolean;
		first: Snippet;
		second: Snippet;
		class?: string;
	}

	let {
		direction = 'horizontal',
		ratio = $bindable(50),
		min = 20,
		max = 80,
		stackOnMobile = false,
		first,
		second,
		class: className = '',
	}: Props = $props();

	let containerEl = $state<HTMLDivElement | null>(null);
	let dragging = $state(false);
	const isH = $derived(direction === 'horizontal');

	function clamp(v: number) {
		return Math.max(min, Math.min(max, Math.round(v)));
	}

	function onPointerDown(e: PointerEvent) {
		if (e.pointerType === 'mouse' && e.button !== 0) return;
		e.preventDefault();
		dragging = true;
		const move = (ev: PointerEvent) => {
			if (!containerEl) return;
			const rect = containerEl.getBoundingClientRect();
			const pct = isH
				? ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 100
				: ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 100;
			ratio = clamp(pct);
		};
		const up = () => {
			dragging = false;
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', up);
		};
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', up);
	}

	function onKeyDown(e: KeyboardEvent) {
		const step = e.shiftKey ? 10 : 4;
		if ((isH && e.key === 'ArrowLeft') || (!isH && e.key === 'ArrowUp')) {
			e.preventDefault();
			ratio = clamp(ratio - step);
		} else if ((isH && e.key === 'ArrowRight') || (!isH && e.key === 'ArrowDown')) {
			e.preventDefault();
			ratio = clamp(ratio + step);
		} else if (e.key === 'Home') {
			e.preventDefault();
			ratio = min;
		} else if (e.key === 'End') {
			e.preventDefault();
			ratio = max;
		}
	}
</script>

<div
	bind:this={containerEl}
	data-slot="split-pane"
	data-direction={direction}
	class={cn(
		'flex h-full w-full overflow-hidden rounded-[var(--radius-card)] border border-border bg-card',
		isH ? (stackOnMobile ? 'flex-col md:flex-row' : 'flex-row') : 'flex-col',
		className,
	)}
>
	<div
		class={cn('min-h-0 min-w-0 overflow-auto', isH && stackOnMobile && 'max-md:!w-full max-md:border-b max-md:border-border')}
		style={isH ? `width: ${ratio}%;` : `height: ${ratio}%;`}
	>
		{@render first()}
	</div>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div
		role="separator"
		aria-orientation={isH ? 'vertical' : 'horizontal'}
		aria-valuemin={min}
		aria-valuemax={max}
		aria-valuenow={ratio}
		aria-label="Resize panels"
		tabindex="0"
		onpointerdown={onPointerDown}
		onkeydown={onKeyDown}
		ondblclick={() => (ratio = 50)}
		class={cn(
			'relative shrink-0 bg-border transition-colors hover:bg-primary focus-visible:bg-primary focus-visible:outline-none',
			isH ? (stackOnMobile ? 'hidden md:block md:w-1.5 md:cursor-col-resize' : 'w-1.5 cursor-col-resize') : 'h-1.5 cursor-row-resize',
			dragging && 'bg-primary',
		)}
		style="touch-action: none;"
	></div>

	<div class="min-h-0 min-w-0 flex-1 overflow-auto">
		{@render second()}
	</div>
</div>
