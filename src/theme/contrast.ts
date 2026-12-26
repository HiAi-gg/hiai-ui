/**
 * @hiai-gg/hiai-ui — WCAG relative-luminance & contrast validation helpers.
 * Supports hex (#rgb / #rrggbb) and rgb()/rgba() color strings.
 */

function parseRgb(color: string): [number, number, number] {
	const trimmed = color.trim();
	if (trimmed.startsWith('#')) {
		const raw = trimmed.slice(1);
		const full =
			raw.length === 3
				? raw
						.split('')
						.map((c) => c + c)
						.join('')
				: raw.slice(0, 6);
		return [
			parseInt(full.slice(0, 2), 16),
			parseInt(full.slice(2, 4), 16),
			parseInt(full.slice(4, 6), 16),
		];
	}
	const rgbMatch = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(trimmed);
	if (rgbMatch) {
		return [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])];
	}
	throw new Error(`Unsupported color format for contrast calculation: "${color}"`);
}

function linearChannel(value: number): number {
	const s = value / 255;
	return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(color: string): number {
	const [r, g, b] = parseRgb(color);
	return 0.2126 * linearChannel(r) + 0.7152 * linearChannel(g) + 0.0722 * linearChannel(b);
}

export function contrastRatio(a: string, b: string): number {
	const hi = Math.max(relativeLuminance(a), relativeLuminance(b));
	const lo = Math.min(relativeLuminance(a), relativeLuminance(b));
	return (hi + 0.05) / (lo + 0.05);
}

/** First candidate meeting the WCAG ratio against `background`, else the first candidate. */
export function pickReadable(background: string, candidates: ReadonlyArray<string>, minimum = 4.5): string {
	return candidates.find((candidate) => contrastRatio(candidate, background) >= minimum) ?? candidates[0];
}
