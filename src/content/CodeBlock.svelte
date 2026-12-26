<!--
  @hiai-gg/hiai-ui/content — CodeBlock
  Clean theme-aware code block with optional filename header, language badge,
  line numbers, and one-click copy button with confirmation feedback.
-->
<script lang="ts">
	import { Check, Copy } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		code: string;
		language?: string;
		filename?: string;
		showLineNumbers?: boolean;
		class?: string;
	}

	let {
		code,
		language,
		filename,
		showLineNumbers = false,
		class: className = '',
	}: Props = $props();

	let copied = $state(false);
	const lines = $derived(code.replace(/\n$/, '').split('\n'));

	async function copy() {
		try {
			await navigator.clipboard.writeText(code);
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch {
			// clipboard unavailable
		}
	}
</script>

<div class={cn('hiai-surface overflow-hidden rounded-[var(--radius-card)]', className)} data-slot="code-block">
	<div class="flex items-center justify-between gap-2 border-b border-border bg-muted/50 px-3.5 py-2 text-xs">
		<div class="flex min-w-0 items-center gap-2">
			{#if filename}
				<span class="truncate font-mono font-semibold text-foreground">{filename}</span>
			{/if}
			{#if language}
				<span class="rounded bg-accent px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-accent-foreground">
					{language}
				</span>
			{/if}
		</div>
		<button
			type="button"
			onclick={copy}
			aria-label="Copy code"
			data-slot="code-block-copy"
			class="inline-flex h-7 items-center gap-1 rounded-[var(--radius-control)] border border-border bg-card px-2 text-[11px] font-semibold text-foreground transition-colors hover:border-primary hover:bg-accent"
		>
			{#if copied}
				<Check class="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
				<span>Copied</span>
			{:else}
				<Copy class="h-3.5 w-3.5" aria-hidden="true" />
				<span>Copy</span>
			{/if}
		</button>
	</div>

	<pre class="overflow-x-auto bg-background p-4 font-mono text-xs leading-relaxed text-foreground"><code>{#if showLineNumbers}{#each lines as line, i (i)}<span class="flex"><span class="mr-4 inline-block w-6 shrink-0 select-none text-right text-muted-foreground/60 tabular-nums">{i + 1}</span><span>{line || ' '}</span></span>{/each}{:else}{code}{/if}</code></pre>
</div>
