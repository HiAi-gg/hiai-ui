import type { NavGroup } from './types.js';

/**
 * Normalizes a navigation path by stripping query/hash and trailing slashes,
 * keeping the root path as `/`.
 */
export function normalizeNavPath(href: string): string {
	const raw = href.split(/[?#]/, 1)[0]?.trim() || '/';
	const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
	if (withLeading === '/') return '/';
	return withLeading.replace(/\/+$/, '') || '/';
}

/**
 * Returns the normalized `href` of the longest enabled sidebar nav item matching
 * `pathname` on a full path segment boundary (`/` matches only `/`, and `/crm`
 * matches `/crm` and `/crm/123` but not `/crm-forms`).
 */
export function findActiveNavHref(
	pathname: string,
	groups: ReadonlyArray<NavGroup>,
): string | null {
	const current = normalizeNavPath(pathname);
	let best: string | null = null;

	for (const group of groups) {
		for (const item of group.items) {
			if (item.disabled || item.comingSoon || !item.href) continue;
			const target = normalizeNavPath(item.href);
			const matches =
				target === '/'
					? current === '/'
					: current === target || current.startsWith(`${target}/`);
			if (matches && (best === null || target.length > best.length)) {
				best = target;
			}
		}
	}

	return best;
}
