/**
 * @hiai-gg/hiai-ui — Svelte portal action
 * Moves fixed overlays/sheets/popovers to `document.body` so ancestor
 * `backdrop-filter`, `transform`, or `filter` rules never trap `position: fixed` or z-index.
 */
export function portal(node: HTMLElement, target: HTMLElement | null = null) {
	if (typeof document === 'undefined') {
		return { destroy() {} };
	}
	const host = target ?? document.body;
	host.appendChild(node);
	return {
		update(nextTarget: HTMLElement | null) {
			(nextTarget ?? document.body).appendChild(node);
		},
		destroy() {
			node.remove();
		},
	};
}
