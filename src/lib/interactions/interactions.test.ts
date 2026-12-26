import { describe, expect, it, vi } from 'vitest';
import {
	isEditableTarget,
	rovingTabindex,
	focusTrap,
	registerShortcuts,
} from './keyboard.js';
import { swipe } from './swipe.js';

describe('interactions/keyboard', () => {
	it('isEditableTarget detects form controls and contenteditable', () => {
		const input = document.createElement('input');
		const textarea = document.createElement('textarea');
		const select = document.createElement('select');
		const btn = document.createElement('button');
		const editable = document.createElement('div');
		editable.setAttribute('contenteditable', 'true');
		const child = document.createElement('span');
		editable.appendChild(child);

		expect(isEditableTarget(input)).toBe(true);
		expect(isEditableTarget(textarea)).toBe(true);
		expect(isEditableTarget(select)).toBe(true);
		expect(isEditableTarget(child)).toBe(true);
		expect(isEditableTarget(btn)).toBe(false);
		expect(isEditableTarget(null)).toBe(false);
	});

	it('rovingTabindex handles LTR ArrowRight/Left, Home/End, and looping', () => {
		const container = document.createElement('div');
		const b1 = document.createElement('button');
		const b2 = document.createElement('button');
		const b3 = document.createElement('button');
		container.append(b1, b2, b3);
		document.body.appendChild(container);

		const action = rovingTabindex(container, { orientation: 'horizontal', loop: true });
		expect(b1.tabIndex).toBe(0);
		expect(b2.tabIndex).toBe(-1);

		b1.focus();
		container.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		expect(document.activeElement).toBe(b2);
		expect(b2.tabIndex).toBe(0);
		expect(b1.tabIndex).toBe(-1);

		container.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
		expect(document.activeElement).toBe(b3);

		container.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		expect(document.activeElement).toBe(b1);

		container.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
		expect(document.activeElement).toBe(b3);

		action.destroy();
		container.remove();
	});

	it('rovingTabindex mirrors ArrowLeft/ArrowRight in RTL direction', () => {
		const container = document.createElement('div');
		container.style.direction = 'rtl';
		const b1 = document.createElement('button');
		const b2 = document.createElement('button');
		container.append(b1, b2);
		document.body.appendChild(container);

		const action = rovingTabindex(container, { orientation: 'horizontal', loop: true });
		b1.focus();
		container.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
		expect(document.activeElement).toBe(b2);

		action.destroy();
		container.remove();
	});

	it('focusTrap wraps Tab/Shift+Tab inside container and restores focus on destroy', async () => {
		const trigger = document.createElement('button');
		document.body.appendChild(trigger);
		trigger.focus();

		const dialog = document.createElement('div');
		const first = document.createElement('button');
		const last = document.createElement('button');
		dialog.append(first, last);
		document.body.appendChild(dialog);

		const trap = focusTrap(dialog, { enabled: true, restoreFocus: true });
		await Promise.resolve();
		expect(document.activeElement).toBe(first);

		last.focus();
		const tabEvt = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
		dialog.dispatchEvent(tabEvt);
		expect(document.activeElement).toBe(first);

		const shiftTabEvt = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true });
		dialog.dispatchEvent(shiftTabEvt);
		expect(document.activeElement).toBe(last);

		trap.destroy();
		await Promise.resolve();
		expect(document.activeElement).toBe(trigger);

		trigger.remove();
		dialog.remove();
	});

	it('registerShortcuts guards against IME isComposing and editable inputs', () => {
		const handler = vi.fn();
		const cleanup = registerShortcuts([{ key: 'k', handler }], document.body);

		const input = document.createElement('input');
		document.body.appendChild(input);
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true }));
		expect(handler).not.toHaveBeenCalled();

		const composingEvt = new KeyboardEvent('keydown', { key: 'k', isComposing: true, bubbles: true });
		if (!composingEvt.isComposing) {
			Object.defineProperty(composingEvt, 'isComposing', { value: true });
		}
		document.body.dispatchEvent(composingEvt);
		expect(handler).not.toHaveBeenCalled();

		document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true }));
		expect(handler).toHaveBeenCalledTimes(1);

		cleanup();
		input.remove();
	});
});

describe('interactions/swipe', () => {
	it('triggers onSwipeLeft and onSwipeRight past threshold', () => {
		const el = document.createElement('div');
		document.body.appendChild(el);
		const onSwipeLeft = vi.fn();
		const onSwipeRight = vi.fn();
		const action = swipe(el, { axis: 'x', threshold: 40, onSwipeLeft, onSwipeRight });

		const makePtr = (type: string, x: number, y = 0) => {
			const e = new Event(type, { bubbles: true, cancelable: true }) as PointerEvent;
			Object.defineProperties(e, {
				pointerId: { value: 1 },
				pointerType: { value: 'touch' },
				isPrimary: { value: true },
				button: { value: 0 },
				clientX: { value: x },
				clientY: { value: y },
			});
			return e;
		};

		el.dispatchEvent(makePtr('pointerdown', 100));
		window.dispatchEvent(makePtr('pointermove', 40));
		window.dispatchEvent(makePtr('pointerup', 40));
		expect(onSwipeLeft).toHaveBeenCalledTimes(1);

		el.dispatchEvent(makePtr('pointerdown', 40));
		window.dispatchEvent(makePtr('pointermove', 110));
		window.dispatchEvent(makePtr('pointerup', 110));
		expect(onSwipeRight).toHaveBeenCalledTimes(1);

		action.destroy();
		el.remove();
	});
});
