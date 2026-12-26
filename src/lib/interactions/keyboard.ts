/**
 * @hiai-gg/hiai-ui/interactions — Keyboard navigation, focus trap & shortcut registry.
 * IME-safe, RTL-aware, and guards against hijacking editable form controls.
 */

const FOCUSABLE_SELECTOR = [
	'a[href]',
	'button:not(:disabled)',
	'input:not(:disabled):not([type="hidden"])',
	'select:not(:disabled)',
	'textarea:not(:disabled)',
	'[tabindex]:not([tabindex="-1"])',
	'[contenteditable="true"]',
].join(',');

export function isEditableTarget(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false;
	const tag = target.tagName;
	if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
	if (target.isContentEditable) return true;
	return Boolean(target.closest('[contenteditable="true"]'));
}

export interface RovingTabindexOptions {
	selector?: string;
	orientation?: 'horizontal' | 'vertical' | 'both';
	loop?: boolean;
	activateOnFocus?: boolean;
}

const DEFAULT_ROVING_SELECTOR =
	'button:not(:disabled), a[href], [role="tab"]:not([aria-disabled="true"]), [role="menuitem"]:not([aria-disabled="true"])';

export function rovingTabindex(node: HTMLElement, initialOptions: RovingTabindexOptions = {}) {
	let opts: RovingTabindexOptions = { ...initialOptions };

	function getItems(): HTMLElement[] {
		const sel = opts.selector ?? DEFAULT_ROVING_SELECTOR;
		return Array.from(node.querySelectorAll<HTMLElement>(sel)).filter(
			(el) => !el.hasAttribute('hidden') && el.getAttribute('aria-hidden') !== 'true',
		);
	}

	function syncInitialTabindex(active?: HTMLElement) {
		const items = getItems();
		if (items.length === 0) return;
		const preferred =
			active ??
			items.find((el) => el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-current') === 'page') ??
			items[0];
		for (const item of items) {
			item.tabIndex = item === preferred ? 0 : -1;
		}
	}

	function focusItem(item: HTMLElement) {
		const items = getItems();
		for (const el of items) {
			el.tabIndex = el === item ? 0 : -1;
		}
		item.focus();
		if (opts.activateOnFocus) {
			item.click();
		}
	}

	function onKeyDown(event: KeyboardEvent) {
		if (event.isComposing) return;
		if (isEditableTarget(event.target)) return;
		if (event.metaKey || event.ctrlKey || event.altKey) return;

		const items = getItems();
		if (items.length === 0) return;

		const currentIdx = items.findIndex((el) => el === document.activeElement || el.contains(document.activeElement));
		if (currentIdx === -1) return;

		const orientation = opts.orientation ?? 'horizontal';
		const loop = opts.loop ?? true;
		const isRtl =
			typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
				? window.getComputedStyle(node).direction === 'rtl'
				: node.getAttribute('dir') === 'rtl';

		let delta = 0;
		let targetIdx: number | null = null;

		if (event.key === 'Home') {
			targetIdx = 0;
		} else if (event.key === 'End') {
			targetIdx = items.length - 1;
		} else if ((orientation === 'horizontal' || orientation === 'both') && event.key === 'ArrowRight') {
			delta = isRtl ? -1 : 1;
		} else if ((orientation === 'horizontal' || orientation === 'both') && event.key === 'ArrowLeft') {
			delta = isRtl ? 1 : -1;
		} else if ((orientation === 'vertical' || orientation === 'both') && event.key === 'ArrowDown') {
			delta = 1;
		} else if ((orientation === 'vertical' || orientation === 'both') && event.key === 'ArrowUp') {
			delta = -1;
		} else {
			return;
		}

		if (targetIdx === null) {
			const next = currentIdx + delta;
			if (loop) {
				targetIdx = (next + items.length) % items.length;
			} else {
				targetIdx = Math.max(0, Math.min(items.length - 1, next));
			}
		}

		if (targetIdx === currentIdx && !loop) return;
		event.preventDefault();
		focusItem(items[targetIdx]);
	}

	function onFocusIn(event: FocusEvent) {
		const target = event.target instanceof HTMLElement ? event.target : null;
		if (!target) return;
		const items = getItems();
		if (items.includes(target)) {
			for (const el of items) el.tabIndex = el === target ? 0 : -1;
		}
	}

	syncInitialTabindex();
	node.addEventListener('keydown', onKeyDown);
	node.addEventListener('focusin', onFocusIn);

	return {
		update(next: RovingTabindexOptions = {}) {
			opts = { ...next };
			syncInitialTabindex();
		},
		destroy() {
			node.removeEventListener('keydown', onKeyDown);
			node.removeEventListener('focusin', onFocusIn);
		},
	};
}

export interface FocusTrapOptions {
	enabled?: boolean;
	initialFocus?: string | HTMLElement | null;
	restoreFocus?: boolean;
}

export function focusTrap(node: HTMLElement, initialOptions: FocusTrapOptions = {}) {
	let opts: FocusTrapOptions = { enabled: true, restoreFocus: true, ...initialOptions };
	let previousFocus: HTMLElement | null = null;
	let active = false;

	function getFocusable(): HTMLElement[] {
		return Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
			(el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true',
		);
	}

	function onKeyDown(event: KeyboardEvent) {
		if (!active || event.key !== 'Tab') return;
		const focusables = getFocusable();
		if (focusables.length === 0) {
			event.preventDefault();
			node.focus();
			return;
		}
		const first = focusables[0];
		const last = focusables[focusables.length - 1];
		const current = document.activeElement;

		if (event.shiftKey) {
			if (current === first || !node.contains(current)) {
				event.preventDefault();
				last.focus();
			}
		} else {
			if (current === last || !node.contains(current)) {
				event.preventDefault();
				first.focus();
			}
		}
	}

	function activate() {
		if (active || typeof document === 'undefined') return;
		active = true;
		previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		node.addEventListener('keydown', onKeyDown);

		queueMicrotask(() => {
			if (!active) return;
			let target: HTMLElement | null = null;
			if (typeof opts.initialFocus === 'string') {
				target = node.querySelector<HTMLElement>(opts.initialFocus);
			} else if (opts.initialFocus instanceof HTMLElement) {
				target = opts.initialFocus;
			}
			if (!target) {
				const focusables = getFocusable();
				target = focusables[0] ?? node;
			}
			if (target && !node.contains(document.activeElement)) {
				target.focus();
			}
		});
	}

	function deactivate() {
		if (!active) return;
		active = false;
		node.removeEventListener('keydown', onKeyDown);
		if (opts.restoreFocus !== false && previousFocus && typeof previousFocus.focus === 'function') {
			const toRestore = previousFocus;
			previousFocus = null;
			queueMicrotask(() => {
				if (document.contains(toRestore)) {
					toRestore.focus();
				}
			});
		} else {
			previousFocus = null;
		}
	}

	if (opts.enabled !== false) activate();

	return {
		update(next: FocusTrapOptions = {}) {
			opts = { enabled: true, restoreFocus: true, ...next };
			if (opts.enabled !== false) activate();
			else deactivate();
		},
		destroy() {
			deactivate();
		},
	};
}

export interface ShortcutBinding {
	key: string;
	mod?: boolean;
	shift?: boolean;
	alt?: boolean;
	allowInInput?: boolean;
	label?: string;
	group?: string;
	handler: (event: KeyboardEvent) => void;
}

export function registerShortcuts(
	bindings: ReadonlyArray<ShortcutBinding>,
	target: Window | HTMLElement | null = typeof window !== 'undefined' ? window : null,
): () => void {
	if (!target) return () => {};

	const onKeyDown = (raw: Event) => {
		const event = raw as KeyboardEvent;
		if (event.isComposing || event.keyCode === 229) return;
		const inEditable = isEditableTarget(event.target);

		for (const binding of bindings) {
			if (inEditable && !binding.allowInInput) continue;

			const wantMod = Boolean(binding.mod);
			const hasMod = event.metaKey || event.ctrlKey;
			if (wantMod !== hasMod) continue;

			const wantAlt = Boolean(binding.alt);
			if (wantAlt !== event.altKey) continue;

			// For printable punctuation like `?`, allow Shift even if shift wasn't explicitly required
			const keyMatches = event.key.toLowerCase() === binding.key.toLowerCase();
			if (!keyMatches) continue;

			if (binding.shift !== undefined) {
				if (binding.shift !== event.shiftKey) continue;
			} else if (binding.key.length === 1 && /[a-z]/i.test(binding.key) && event.shiftKey) {
				continue;
			}

			binding.handler(event);
			return;
		}
	};

	target.addEventListener('keydown', onKeyDown);
	return () => {
		target.removeEventListener('keydown', onKeyDown);
	};
}
