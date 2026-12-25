/** 24-language flag catalog (expatflow / webs LanguageSelector). Emoji only — no flagcdn. */

export const FLAG_EMOJI: Record<string, string> = {
  en: "🇬🇧",
  es: "🇪🇸",
  ru: "🇷🇺",
  fr: "🇫🇷",
  de: "🇩🇪",
  pt: "🇵🇹",
  it: "🇮🇹",
  nl: "🇳🇱",
  pl: "🇵🇱",
  tr: "🇹🇷",
  ar: "🇸🇦",
  ur: "🇵🇰",
  hi: "🇮🇳",
  bn: "🇧🇩",
  id: "🇮🇩",
  ja: "🇯🇵",
  ko: "🇰🇷",
  zh: "🇨🇳",
  th: "🇹🇭",
  sw: "🇰🇪",
  vi: "🇻🇳",
  uk: "🇺🇦",
  cs: "🇨🇿",
  ro: "🇷🇴",
};

export const FLAG_COUNTRY: Record<string, string> = {
  en: "gb",
  es: "es",
  ru: "ru",
  fr: "fr",
  de: "de",
  pt: "pt",
  it: "it",
  nl: "nl",
  pl: "pl",
  tr: "tr",
  ar: "sa",
  ur: "pk",
  hi: "in",
  bn: "bd",
  id: "id",
  ja: "jp",
  ko: "kr",
  zh: "cn",
  th: "th",
  sw: "ke",
  vi: "vn",
  uk: "ua",
  cs: "cz",
  ro: "ro",
};

export const CANON_LANGUAGE_CODES = Object.keys(FLAG_EMOJI);

/** 24-language catalog for `<LanguageSelector>` / `<PublicPage locales>`. Native names. */
export const CANON_LANGUAGES: { code: string; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'ru', name: 'Русский' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'pt', name: 'Português' },
  { code: 'it', name: 'Italiano' },
  { code: 'nl', name: 'Nederlands' },
  { code: 'pl', name: 'Polski' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'ar', name: 'العربية' },
  { code: 'ur', name: 'اردو' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'id', name: 'Bahasa Indonesia' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'zh', name: '中文' },
  { code: 'th', name: 'ไทย' },
  { code: 'sw', name: 'Kiswahili' },
  { code: 'vi', name: 'Tiếng Việt' },
  { code: 'uk', name: 'Українська' },
  { code: 'cs', name: 'Čeština' },
  { code: 'ro', name: 'Română' },
];

export function flagEmoji(code: string, fallback?: string): string {
  const key = code.trim().toLowerCase();
  return FLAG_EMOJI[key] || fallback || FLAG_EMOJI[key.slice(0, 2)] || code.toUpperCase().slice(0, 2);
}

export function flagCountry(code: string): string {
  const key = code.trim().toLowerCase();
  return FLAG_COUNTRY[key] || "";
}
