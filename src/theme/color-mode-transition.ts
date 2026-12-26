/**
 * @hiai-gg/hiai-ui — Circular View Transitions color-mode reveal.
 * Safe fallback for browsers without `startViewTransition` and respects `prefers-reduced-motion`.
 */
export interface ColorModeOrigin {
	clientX: number;
	clientY: number;
}

export function runColorModeTransition(
	apply: () => void,
	origin?: ColorModeOrigin | MouseEvent | null,
): void {
	if (typeof document === 'undefined' || typeof window === 'undefined') {
		apply();
		return;
	}

	const reduced =
		typeof window.matchMedia === 'function' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const doc = document as Document & {
		startViewTransition?: (cb: () => void) => {
			finished: Promise<void>;
			ready?: Promise<void>;
			updateCallbackDone?: Promise<void>;
		};
	};

	if (reduced || typeof doc.startViewTransition !== 'function') {
		apply();
		return;
	}

	const root = document.documentElement;
	const x = origin ? `${Math.round(origin.clientX)}px` : '50%';
	const y = origin ? `${Math.round(origin.clientY)}px` : '50%';
	root.style.setProperty('--click-x', x);
	root.style.setProperty('--click-y', y);
	root.classList.add('theme-transitioning');

	const transition = doc.startViewTransition(() => {
		apply();
	});

	void transition.ready?.catch(() => {});
	void transition.updateCallbackDone?.catch(() => {});
	void transition.finished
		.catch(() => {
			// Ignore aborted/timed-out view transitions in rapid toggles or slow frames.
		})
		.finally(() => {
			root.classList.remove('theme-transitioning');
		});
}
