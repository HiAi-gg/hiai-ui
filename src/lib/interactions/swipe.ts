/**
 * @hiai-gg/hiai-ui/interactions — Pointer-based swipe gesture Svelte action.
 * Uses Pointer Events so touch, pen, and desktop drag all share one code path.
 * Never swallows native clicks when displacement stays below 10px, and ignores
 * multi-touch or non-primary mouse buttons.
 */

export type SwipeAxis = 'x' | 'y' | 'both';

export interface SwipeOptions {
	axis?: SwipeAxis;
	/** Minimum distance in px to trigger a swipe callback on release (default 48). */
	threshold?: number;
	/** Minimum velocity in px/ms to trigger a quick flick swipe (default 0.35). */
	velocityThreshold?: number;
	/** Disable gesture recognition without detaching the action. */
	disabled?: boolean;
	/**
	 * For vertical swipe-down drawers/sheets: skip starting a downward drag when
	 * the pointer begins inside a scrollable descendant that isn't scrolled to top.
	 */
	respectScrollTop?: boolean;
	onStart?: (event: PointerEvent) => void;
	onMove?: (dx: number, dy: number, event: PointerEvent) => void;
	onEnd?: (dx: number, dy: number, event: PointerEvent) => void;
	onSwipeLeft?: (dx: number) => void;
	onSwipeRight?: (dx: number) => void;
	onSwipeUp?: (dy: number) => void;
	onSwipeDown?: (dy: number) => void;
}

function hasScrolledAncestor(target: EventTarget | null, boundary: HTMLElement): boolean {
	let el = target instanceof HTMLElement ? target : null;
	while (el && el !== boundary) {
		const style = typeof window !== 'undefined' ? window.getComputedStyle(el) : null;
		const overflowY = style?.overflowY ?? '';
		if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollTop > 0) {
			return true;
		}
		el = el.parentElement;
	}
	return boundary.scrollTop > 0;
}

function isInteractiveIgnoreTarget(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false;
	return Boolean(target.closest('input, textarea, select, [contenteditable="true"], video, audio, [data-swipe-ignore]'));
}

export function swipe(node: HTMLElement, initialOptions: SwipeOptions = {}) {
	let opts = { ...initialOptions };
	let activePointerId: number | null = null;
	let startX = 0;
	let startY = 0;
	let startTime = 0;
	let lastDx = 0;
	let lastDy = 0;
	let engaged = false;
	let suppressedClick = false;
	let blockedByScroll = false;

	function reset() {
		activePointerId = null;
		lastDx = 0;
		lastDy = 0;
		engaged = false;
		blockedByScroll = false;
	}

	function onPointerDown(event: PointerEvent) {
		if (opts.disabled) return;
		if (event.pointerType === 'mouse' && event.button !== 0) return;
		if (!event.isPrimary) return;
		if (isInteractiveIgnoreTarget(event.target)) return;

		activePointerId = event.pointerId;
		startX = event.clientX;
		startY = event.clientY;
		startTime = performance.now();
		lastDx = 0;
		lastDy = 0;
		engaged = false;
		suppressedClick = false;
		blockedByScroll = Boolean(opts.respectScrollTop && hasScrolledAncestor(event.target, node));
	}

	function onPointerMove(event: PointerEvent) {
		if (opts.disabled || activePointerId === null || event.pointerId !== activePointerId) return;

		const dx = event.clientX - startX;
		const dy = event.clientY - startY;
		const absX = Math.abs(dx);
		const absY = Math.abs(dy);
		const axis = opts.axis ?? 'x';

		if (blockedByScroll) {
			if (axis === 'y' && dy > 0) return;
		}

		if (!engaged) {
			if (absX < 8 && absY < 8) return;
			if (axis === 'x' && absY > absX * 1.2) {
				reset();
				return;
			}
			if (axis === 'y' && absX > absY * 1.2) {
				reset();
				return;
			}
			engaged = true;
			opts.onStart?.(event);
		}

		lastDx = dx;
		lastDy = dy;
		opts.onMove?.(dx, dy, event);
	}

	function finish(event: PointerEvent, cancelled: boolean) {
		if (activePointerId === null || event.pointerId !== activePointerId) return;

		const dx = cancelled ? 0 : event.clientX - startX || lastDx;
		const dy = cancelled ? 0 : event.clientY - startY || lastDy;
		const dt = Math.max(1, performance.now() - startTime);
		const absX = Math.abs(dx);
		const absY = Math.abs(dy);
		const threshold = opts.threshold ?? 48;
		const velocityThreshold = opts.velocityThreshold ?? 0.35;
		const axis = opts.axis ?? 'x';
		const wasEngaged = engaged;

		reset();

		if (wasEngaged && (absX >= 10 || absY >= 10)) {
			suppressedClick = true;
			setTimeout(() => {
				suppressedClick = false;
			}, 40);
		}

		if (!wasEngaged) return;

		opts.onEnd?.(dx, dy, event);
		if (cancelled) return;

		const vx = absX / dt;
		const vy = absY / dt;

		if (axis === 'x' || (axis === 'both' && absX >= absY)) {
			if (absX >= threshold || (vx >= velocityThreshold && absX >= 20)) {
				if (dx < 0) opts.onSwipeLeft?.(dx);
				else opts.onSwipeRight?.(dx);
			}
		}

		if (axis === 'y' || (axis === 'both' && absY > absX)) {
			if (absY >= threshold || (vy >= velocityThreshold && absY >= 20)) {
				if (dy < 0) opts.onSwipeUp?.(dy);
				else opts.onSwipeDown?.(dy);
			}
		}
	}

	function onPointerUp(event: PointerEvent) {
		finish(event, false);
	}

	function onPointerCancel(event: PointerEvent) {
		finish(event, true);
	}

	function onClickCapture(event: MouseEvent) {
		if (suppressedClick) {
			event.preventDefault();
			event.stopPropagation();
			suppressedClick = false;
		}
	}

	node.addEventListener('pointerdown', onPointerDown, { passive: true });
	window.addEventListener('pointermove', onPointerMove, { passive: true });
	window.addEventListener('pointerup', onPointerUp, { passive: true });
	window.addEventListener('pointercancel', onPointerCancel, { passive: true });
	node.addEventListener('click', onClickCapture, true);

	return {
		update(next: SwipeOptions = {}) {
			opts = { ...next };
		},
		destroy() {
			node.removeEventListener('pointerdown', onPointerDown);
			window.removeEventListener('pointermove', onPointerMove);
			window.removeEventListener('pointerup', onPointerUp);
			window.removeEventListener('pointercancel', onPointerCancel);
			node.removeEventListener('click', onClickCapture, true);
		},
	};
}
