<!--
  @hiai-gg/hiai-ui/chrome — ShareLinks
  Compact theme-reactive social share bar (X, Telegram, WhatsApp, Facebook, LinkedIn + Copy link).
-->
<script lang="ts">
	import { Check, Copy } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		title?: string;
		url?: string;
		labelShare?: string;
		labelCopy?: string;
		labelCopied?: string;
		labelX?: string;
		labelTelegram?: string;
		labelWhatsapp?: string;
		labelFacebook?: string;
		labelLinkedin?: string;
		class?: string;
	}

	let {
		title = '',
		url = '',
		labelShare = 'Share',
		labelCopy = 'Copy link',
		labelCopied = 'Copied',
		labelX = 'Share on X',
		labelTelegram = 'Share on Telegram',
		labelWhatsapp = 'Share on WhatsApp',
		labelFacebook = 'Share on Facebook',
		labelLinkedin = 'Share on LinkedIn',
		class: className = '',
	}: Props = $props();

	let copied = $state(false);
	const href = $derived(url || (typeof window !== 'undefined' ? window.location.href : ''));
	const encodedUrl = $derived(encodeURIComponent(href));
	const encodedTitle = $derived(encodeURIComponent(title));

	async function copyLink() {
		if (!href) return;
		try {
			await navigator.clipboard.writeText(href);
		} catch {
			if (typeof document !== 'undefined') {
				const ta = document.createElement('textarea');
				ta.value = href;
				document.body.appendChild(ta);
				ta.select();
				document.execCommand('copy');
				document.body.removeChild(ta);
			}
		}
		copied = true;
		setTimeout(() => {
			copied = false;
		}, 2000);
	}

	const btnClass =
		'inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
</script>

<div
	data-slot="share-links"
	class={cn('flex flex-wrap items-center gap-1 text-xs text-muted-foreground sm:flex-nowrap', className)}
>
	{#if labelShare}
		<span class="mr-1 shrink-0 font-medium">{labelShare}:</span>
	{/if}
	<a
		class={btnClass}
		href="https://twitter.com/intent/tweet?text={encodedTitle}&url={encodedUrl}"
		target="_blank"
		rel="noopener noreferrer"
		title={labelX}
		aria-label={labelX}
	>
		<svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
	</a>
	<a
		class={btnClass}
		href="https://t.me/share/url?url={encodedUrl}&text={encodedTitle}"
		target="_blank"
		rel="noopener noreferrer"
		title={labelTelegram}
		aria-label={labelTelegram}
	>
		<svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M21.5 3.4 2.9 10.6c-1.3.5-1.3 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8 1 .8.5 0 .7-.2 1-.6l2.7-2.6 4.6 3.4c.8.5 1.4.2 1.6-.8l2.9-13.7c.3-1.2-.4-1.8-1.3-1.4zM8.3 13.2l9.6-6-7.5 7.2-.3 2.9-1.8-4.1z" /></svg>
	</a>
	<a
		class={btnClass}
		href="https://wa.me/?text={encodedTitle}%0A{encodedUrl}"
		target="_blank"
		rel="noopener noreferrer"
		title={labelWhatsapp}
		aria-label={labelWhatsapp}
	>
		<svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.84c0 1.74.46 3.44 1.34 4.94L2 22l5.37-1.41a10 10 0 0 0 4.67 1.19h.01c5.46 0 9.89-4.4 9.89-9.85C21.94 6.4 17.5 2 12.04 2zm5.76 14.14c-.24.68-1.4 1.3-1.94 1.34-.5.04-1.12.06-1.8-.11-.42-.11-.95-.31-1.64-.6-2.89-1.25-4.77-4.16-4.92-4.35-.14-.2-1.18-1.57-1.18-3 0-1.42.74-2.12 1-2.41.24-.28.54-.35.72-.35h.52c.16 0 .39-.06.6.46.24.54.8 1.96.87 2.1.07.14.12.3.02.49-.1.2-.14.32-.28.5-.14.17-.3.38-.42.51-.14.14-.28.3-.12.58.16.28.7 1.16 1.5 1.88 1.04.93 1.9 1.22 2.18 1.36.28.14.44.12.6-.07.16-.2.7-.81.88-1.09.18-.28.37-.23.62-.14.24.1 1.54.73 1.8.86.26.14.44.2.5.3.07.12.07.68-.17 1.36z" /></svg>
	</a>
	<a
		class={btnClass}
		href="https://www.facebook.com/sharer/sharer.php?u={encodedUrl}"
		target="_blank"
		rel="noopener noreferrer"
		title={labelFacebook}
		aria-label={labelFacebook}
	>
		<svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.2h2.4l.36-2.8h-2.76V9.2c0-.8.22-1.36 1.38-1.36H16.5V5.32c-.24-.03-.98-.1-1.86-.1-1.84 0-3.1 1.12-3.1 3.18v1.78H9v2.8h2.54V21h1.96z" /></svg>
	</a>
	<a
		class={btnClass}
		href="https://www.linkedin.com/sharing/share-offsite/?url={encodedUrl}"
		target="_blank"
		rel="noopener noreferrer"
		title={labelLinkedin}
		aria-label={labelLinkedin}
	>
		<svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M6.5 9.5H4V20h2.5V9.5zM5.25 4A1.5 1.5 0 1 0 5.26 7a1.5 1.5 0 0 0-.01-3zM20 20h-2.5v-5.6c0-1.34-.02-3.06-1.86-3.06-1.86 0-2.15 1.45-2.15 2.96V20H11V9.5h2.4v1.44h.03c.33-.64 1.15-1.31 2.37-1.31 2.54 0 3.2 1.67 3.2 3.84V20z" /></svg>
	</a>
	<button
		type="button"
		class={btnClass}
		onclick={copyLink}
		title={copied ? labelCopied : labelCopy}
		aria-label={copied ? labelCopied : labelCopy}
	>
		{#if copied}
			<Check class="h-4 w-4 text-success" aria-hidden="true" />
		{:else}
			<Copy class="h-4 w-4" aria-hidden="true" />
		{/if}
	</button>
</div>
