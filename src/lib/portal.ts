/**
 * @hiai-gg/hiai-ui — Svelte portal action with optional ThemeScope target context.
 * Moves fixed overlays/sheets/popovers to the active `ThemeScope` portal host (if any)
 * or `document.body` so ancestor `backdrop-filter`, `transform`, or `filter` rules never
 * trap `position: fixed`, while scoped preview themes stay fully isolated.
 */
import { getContext, setContext } from 'svelte';

const PORTAL_TARGET_KEY = Symbol('hiai-ui-portal-target');

export type PortalTargetGetter = () => HTMLElement | null;

export function setPortalTarget(getter: PortalTargetGetter): void {
	setContext(PORTAL_TARGET_KEY, getter);
}

export function getPortalTarget(): PortalTargetGetter | undefined {
	try {
		return getContext<PortalTargetGetter | undefined>(PORTAL_TARGET_KEY);
	} catch {
		return undefined;
	}
}

export function resolvePortalHost(explicit?: HTMLElement | null): HTMLElement | null {
	if (typeof document === 'undefined') return null;
	if (explicit) return explicit;
	const getter = getPortalTarget();
	return getter?.() ?? document.body;
}

export function portal(node: HTMLElement, target: HTMLElement | null = null) {
	if (typeof document === 'undefined') {
		return { destroy() {} };
	}
	const host = resolvePortalHost(target);
	host?.appendChild(node);
	return {
		update(nextTarget: HTMLElement | null) {
			resolvePortalHost(nextTarget)?.appendChild(node);
		},
		destroy() {
			node.remove();
		},
	};
}
