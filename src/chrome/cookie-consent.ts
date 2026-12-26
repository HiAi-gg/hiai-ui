/**
 * @hiai-gg/hiai-ui/chrome — Shared Cookie Consent Store & Persistence
 * Synchronizes CookieConsentBanner and LegalTabs ("Cookies" preferences tab) live.
 */
export const COOKIE_CONSENT_STORAGE_KEY = 'hiai-cookie-consent' as const;

export type CookieDecision = 'accepted' | 'rejected' | 'custom';

export interface CookiePreferences {
	essential: true;
	preferences: boolean;
	analytics: boolean;
	marketing: boolean;
	decision: CookieDecision;
	updatedAt?: string;
}

export const DEFAULT_COOKIE_PREFS: CookiePreferences = {
	essential: true,
	preferences: true,
	analytics: false,
	marketing: false,
	decision: 'rejected',
};

const listeners = new Set<(prefs: CookiePreferences | null, storageKey: string) => void>();

function notify(prefs: CookiePreferences | null, storageKey: string): void {
	for (const fn of listeners) fn(prefs, storageKey);
}

export function subscribeCookiePreferences(
	fn: (prefs: CookiePreferences | null, storageKey: string) => void,
): () => void {
	listeners.add(fn);
	return () => {
		listeners.delete(fn);
	};
}

export function readCookiePreferences(
	storageKey: string = COOKIE_CONSENT_STORAGE_KEY,
): CookiePreferences | null {
	if (typeof window === 'undefined') return null;
	try {
		const raw = window.localStorage.getItem(storageKey);
		if (!raw) return null;
		if (raw === 'accepted') {
			return { essential: true, preferences: true, analytics: true, marketing: true, decision: 'accepted' };
		}
		if (raw === 'rejected') {
			return { essential: true, preferences: false, analytics: false, marketing: false, decision: 'rejected' };
		}
		const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
		if (!parsed || typeof parsed !== 'object') return null;
		return {
			essential: true,
			preferences: Boolean(parsed.preferences),
			analytics: Boolean(parsed.analytics),
			marketing: Boolean(parsed.marketing),
			decision:
				parsed.decision === 'accepted' || parsed.decision === 'rejected' || parsed.decision === 'custom'
					? parsed.decision
					: 'custom',
			updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined,
		};
	} catch {
		return null;
	}
}

export function saveCookiePreferences(
	input: Omit<CookiePreferences, 'essential' | 'updatedAt'>,
	storageKey: string = COOKIE_CONSENT_STORAGE_KEY,
): CookiePreferences {
	const next: CookiePreferences = {
		essential: true,
		preferences: Boolean(input.preferences),
		analytics: Boolean(input.analytics),
		marketing: Boolean(input.marketing),
		decision: input.decision,
		updatedAt: new Date().toISOString(),
	};
	if (typeof window !== 'undefined') {
		try {
			window.localStorage.setItem(storageKey, JSON.stringify(next));
		} catch {
			// private mode / quota
		}
	}
	notify(next, storageKey);
	return next;
}

export function resetCookiePreferences(storageKey: string = COOKIE_CONSENT_STORAGE_KEY): void {
	if (typeof window !== 'undefined') {
		try {
			window.localStorage.removeItem(storageKey);
		} catch {
			// ignore
		}
	}
	notify(null, storageKey);
}
