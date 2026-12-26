/**
 * @hiai-gg/hiai-ui — EN + PT (latin-ext) + RU (cyrillic) Google Font Presets
 *
 * English and Portuguese are primary (latin + latin-ext diacritics: ã, õ, ç, á, é, í, ó, ú, â, ê, ô, à).
 * Russian (cyrillic) is secondary — display faces without Cyrillic glyphs pair with a matched fallback.
 */

export type FontPresetId =
	| 'hiai'
	| 'modern'
	| 'jakarta'
	| 'tech'
	| 'broadcast'
	| 'editorial'
	| 'storybook'
	| 'travel'
	| 'friendly'
	| 'atlas'
	| 'poster'
	| 'luxury'
	| 'comic';

export interface FontPresetDef {
	id: FontPresetId;
	label: string;
	description: string;
	heading: string;
	body: string;
	mono: string;
	nativeCyrillic: boolean;
	/** Google Fonts CSS2 family parameters */
	googleFamilies: ReadonlyArray<string>;
	/** Optional Cyrillic fallback families appended when includeCyrillic is true */
	cyrillicFallbackFamilies?: ReadonlyArray<string>;
}

export const FONT_PRESETS: ReadonlyArray<FontPresetDef> = [
	{
		id: 'hiai',
		label: 'HiAi Canon',
		description: 'Inter + JetBrains Mono (native EN/PT/RU)',
		heading: '"Inter Variable", "Inter", ui-sans-serif, system-ui, sans-serif',
		body: '"Inter Variable", "Inter", ui-sans-serif, system-ui, sans-serif',
		mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: true,
		googleFamilies: [
			'family=Inter:wght@400;500;600;700;800',
			'family=JetBrains+Mono:wght@400;500;600',
		],
	},
	{
		id: 'modern',
		label: 'Modern',
		description: 'Onest + Inter (native EN/PT/RU)',
		heading: '"Onest", "Inter", ui-sans-serif, system-ui, sans-serif',
		body: '"Inter", "Onest", ui-sans-serif, system-ui, sans-serif',
		mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: true,
		googleFamilies: [
			'family=Onest:wght@400;500;600;700;800',
			'family=Inter:wght@400;500;600;700',
			'family=JetBrains+Mono:wght@400;500',
		],
	},
	{
		id: 'jakarta',
		label: 'Jakarta',
		description: 'Plus Jakarta Sans with Onest/Inter Cyrillic fallback',
		heading: '"Plus Jakarta Sans", "Onest", ui-sans-serif, system-ui, sans-serif',
		body: '"Plus Jakarta Sans", "Inter", ui-sans-serif, system-ui, sans-serif',
		mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: false,
		googleFamilies: [
			'family=Plus+Jakarta+Sans:wght@400;500;600;700;800',
			'family=JetBrains+Mono:wght@400;500',
		],
		cyrillicFallbackFamilies: [
			'family=Onest:wght@600;700;800',
			'family=Inter:wght@400;500;600;700',
		],
	},
	{
		id: 'tech',
		label: 'Tech',
		description: 'Syne + Manrope + Fira Code (Unbounded Cyrillic display)',
		heading: '"Syne", "Unbounded", ui-sans-serif, system-ui, sans-serif',
		body: '"Manrope", "Inter", ui-sans-serif, system-ui, sans-serif',
		mono: '"Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: false,
		googleFamilies: [
			'family=Syne:wght@500;700;800',
			'family=Manrope:wght@400;500;600;700',
			'family=Fira+Code:wght@400;500',
		],
		cyrillicFallbackFamilies: ['family=Unbounded:wght@500;700;800'],
	},
	{
		id: 'broadcast',
		label: 'Broadcast',
		description: 'Space Grotesk + Inter + JetBrains Mono (newsroom)',
		heading: '"Space Grotesk", "Unbounded", ui-sans-serif, system-ui, sans-serif',
		body: '"Inter", ui-sans-serif, system-ui, sans-serif',
		mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: false,
		googleFamilies: [
			'family=Space+Grotesk:wght@500;600;700',
			'family=Inter:wght@400;500;600;700;800',
			'family=JetBrains+Mono:wght@400;500;700',
		],
		cyrillicFallbackFamilies: ['family=Unbounded:wght@500;700'],
	},
	{
		id: 'editorial',
		label: 'Editorial',
		description: 'Newsreader + Plus Jakarta Sans (Lora + Manrope Cyrillic)',
		heading: '"Newsreader", "Lora", ui-serif, Georgia, serif',
		body: '"Plus Jakarta Sans", "Manrope", ui-sans-serif, system-ui, sans-serif',
		mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: false,
		googleFamilies: [
			'family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,700;1,6..72,400',
			'family=Plus+Jakarta+Sans:wght@400;500;600;700',
			'family=IBM+Plex+Mono:wght@400;500',
		],
		cyrillicFallbackFamilies: [
			'family=Lora:ital,wght@0,400;0,600;0,700;1,400',
			'family=Manrope:wght@400;500;600;700',
		],
	},
	{
		id: 'storybook',
		label: 'Storybook',
		description: 'Fraunces + Nunito Sans (Cormorant + Nunito Cyrillic)',
		heading: '"Fraunces", "Cormorant Garamond", ui-serif, Georgia, serif',
		body: '"Nunito Sans", "Nunito", ui-sans-serif, system-ui, sans-serif',
		mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: false,
		googleFamilies: [
			'family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600',
			'family=Nunito+Sans:wght@400;500;600;700;800',
		],
		cyrillicFallbackFamilies: [
			'family=Cormorant+Garamond:wght@500;600;700',
			'family=Nunito:wght@400;500;600;700',
		],
	},
	{
		id: 'travel',
		label: 'Travel',
		description: 'Barlow Condensed + Bricolage Grotesque + Plus Jakarta Sans',
		heading: '"Barlow Condensed", "Bricolage Grotesque", "Onest", ui-sans-serif, system-ui, sans-serif',
		body: '"Plus Jakarta Sans", "Manrope", ui-sans-serif, system-ui, sans-serif',
		mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: false,
		googleFamilies: [
			'family=Barlow+Condensed:ital,wght@0,700;0,800;1,700;1,800',
			'family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800',
			'family=Plus+Jakarta+Sans:wght@400;500;600;700;800',
		],
		cyrillicFallbackFamilies: [
			'family=Onest:wght@600;700;800',
			'family=Manrope:wght@400;500;600;700',
		],
	},
	{
		id: 'friendly',
		label: 'Friendly',
		description: 'Rubik + Nunito (native EN/PT/RU)',
		heading: '"Rubik", ui-sans-serif, system-ui, sans-serif',
		body: '"Nunito", ui-sans-serif, system-ui, sans-serif',
		mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: true,
		googleFamilies: [
			'family=Rubik:wght@400;500;600;700;800',
			'family=Nunito:wght@400;500;600;700;800',
			'family=JetBrains+Mono:wght@400;500',
		],
	},
	{
		id: 'atlas',
		label: 'Atlas',
		description: 'Cormorant Garamond + IBM Plex Mono (native EN/PT/RU)',
		heading: '"Cormorant Garamond", ui-serif, Georgia, serif',
		body: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: true,
		googleFamilies: [
			'family=Cormorant+Garamond:wght@500;600;700',
			'family=IBM+Plex+Mono:wght@400;500;600',
		],
	},
	{
		id: 'poster',
		label: 'Poster',
		description: 'Bebas Neue + Space Grotesk (Unbounded Cyrillic display)',
		heading: '"Bebas Neue", "Unbounded", ui-sans-serif, system-ui, sans-serif',
		body: '"Space Grotesk", "Inter", ui-sans-serif, system-ui, sans-serif',
		mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: false,
		googleFamilies: [
			'family=Bebas+Neue',
			'family=Space+Grotesk:wght@500;600;700',
			'family=JetBrains+Mono:wght@400;500',
		],
		cyrillicFallbackFamilies: [
			'family=Unbounded:wght@600;700;800',
			'family=Inter:wght@400;500;600',
		],
	},
	{
		id: 'luxury',
		label: 'Luxury',
		description: 'Playfair Display + Manrope (native EN/PT/RU)',
		heading: '"Playfair Display", ui-serif, Georgia, serif',
		body: '"Manrope", ui-sans-serif, system-ui, sans-serif',
		mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: true,
		googleFamilies: [
			'family=Playfair+Display:ital,wght@0,500;0,700;1,500',
			'family=Manrope:wght@400;500;600;700',
		],
	},
	{
		id: 'comic',
		label: 'Comic',
		description: 'Schoolbell + Rubik + Nunito (playful hand-lettered zine)',
		heading: '"Schoolbell", "Rubik", ui-sans-serif, system-ui, sans-serif',
		body: '"Nunito", ui-sans-serif, system-ui, sans-serif',
		mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
		nativeCyrillic: false,
		googleFamilies: [
			'family=Schoolbell',
			'family=Rubik:wght@600;700;800',
			'family=Nunito:wght@400;600;700',
		],
		cyrillicFallbackFamilies: ['family=Rubik:wght@600;700;800'],
	},
];

export function getFontPresetById(id: string): FontPresetDef {
	return FONT_PRESETS.find((f) => f.id === id) ?? FONT_PRESETS[0];
}

export const LOCALE_SCRIPT_FAMILIES: Readonly<Record<string, ReadonlyArray<string>>> = {
	zh: ['family=Noto+Sans+SC:wght@400;500;600;700'],
	hi: ['family=Noto+Sans+Devanagari:wght@400;500;600;700'],
	ar: ['family=Noto+Sans+Arabic:wght@400;500;600;700'],
	bn: ['family=Noto+Sans+Bengali:wght@400;500;600;700'],
};

export function buildGoogleFontsUrl(
	presetId: FontPresetId,
	opts?: { includeCyrillic?: boolean; locale?: string },
): string {
	const preset = getFontPresetById(presetId);
	const includeCyrillic = opts?.includeCyrillic ?? true;
	const localeBase = opts?.locale?.trim().toLowerCase().split(/[-_]/)[0];
	const scriptFamilies = localeBase ? (LOCALE_SCRIPT_FAMILIES[localeBase] ?? []) : [];
	const families = [
		...preset.googleFamilies,
		...(includeCyrillic && preset.cyrillicFallbackFamilies ? preset.cyrillicFallbackFamilies : []),
		...scriptFamilies,
	];
	return `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
}
