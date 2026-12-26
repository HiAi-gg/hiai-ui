<!--
  @hiai-gg/hiai-ui/content — AffiliateDisclosure
  Editorial affiliate / sponsored link disclosure strip (`subtle`, `card`, `banner`).
-->
<script lang="ts">
	import { Info } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		text?: string;
		href?: string;
		linkLabel?: string;
		variant?: 'subtle' | 'card' | 'banner';
		class?: string;
	}

	let {
		text = 'Some links on this page may be affiliate links. Purchases support our independent work at no extra cost to you.',
		href,
		linkLabel = 'Learn more',
		variant = 'card',
		class: className = '',
	}: Props = $props();
</script>

<aside
	role="note"
	data-slot="affiliate-disclosure"
	data-variant={variant}
	class={cn(
		'flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground',
		variant === 'card' && 'rounded-[var(--radius-control)] border border-border bg-muted/45 px-3.5 py-2.5',
		variant === 'banner' && 'border-y border-border bg-accent/55 px-4 py-2 text-accent-foreground',
		variant === 'subtle' && 'px-1 py-1 italic',
		className,
	)}
>
	<Info class="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
	<p class="m-0">
		{text}
		{#if href}
			<a {href} class="ml-1 font-semibold text-primary underline hover:opacity-80">{linkLabel}</a>
		{/if}
	</p>
</aside>
