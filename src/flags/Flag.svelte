<script lang="ts">
  import { flagCountry, flagEmoji } from './catalog';
  import { FLAG_SVG } from './svg-data';

  interface Props {
    code: string;
    label?: string;
    class?: string;
    variant?: 'round' | 'emoji';
    size?: number;
    decorative?: boolean;
  }

  let { code, label, class: className = '', variant = 'round', size = 18, decorative = false }: Props = $props();

  const iso = $derived((flagCountry(code) || code).trim().toLowerCase());
  const svg = $derived(FLAG_SVG[iso] || '');
  const emoji = $derived(flagEmoji(code));
</script>

{#if variant === 'emoji' || !svg}
  <span
    class={className}
    role={decorative ? undefined : 'img'}
    aria-hidden={decorative ? 'true' : undefined}
    aria-label={decorative ? undefined : (label || code)}
    data-flag={iso}
    data-flag-variant="emoji"
    style="font-family: 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif; line-height: 1;"
  >
    {emoji}
  </span>
{:else}
  <span
    class={className}
    role={decorative ? undefined : 'img'}
    aria-hidden={decorative ? 'true' : undefined}
    aria-label={decorative ? undefined : (label || code)}
    data-flag={iso}
    data-flag-variant="round"
    style="display: inline-flex; width: {size}px; height: {size}px; border-radius: 9999px; overflow: hidden; line-height: 0;"
  >
    {@html svg.replace('<svg', `<svg width="${size}" height="${size}"`)}
  </span>
{/if}
