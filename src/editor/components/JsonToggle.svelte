<!--
  @hiai-gg/hiai-ui/editor — JsonToggle
  Read-only formatted ProseMirror/TipTap JSON inspector with copy button (from DocsMint).
-->
<script lang="ts">
	import { Check, Copy } from 'lucide-svelte';
	import { cn } from '../../lib/utils.js';

	interface Props {
		value: object | string;
		copyLabel?: string;
		copiedLabel?: string;
		class?: string;
	}

	let {
		value,
		copyLabel = 'Copy JSON',
		copiedLabel = 'Copied',
		class: className = '',
	}: Props = $props();

	let copied = $state(false);
	const formatted = $derived(
		typeof value === 'string' ? value : JSON.stringify(value, null, 2),
	);

	async function handleCopy() {
		try {
			await navigator.clipboard.writeText(formatted);
			copied = true;
			setTimeout(() => (copied = false), 1600);
		} catch {
			// clipboard unavailable
		}
	}
</script>

<div class={cn('hiai-surface relative overflow-hidden', className)} data-slot="editor-json-toggle">
	<button
		type="button"
		onclick={handleCopy}
		aria-label={copied ? copiedLabel : copyLabel}
		class="absolute right-2 top-2 inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-accent"
	>
		{#if copied}
			<Check class="h-3.5 w-3.5 text-success" aria-hidden="true" />
			{copiedLabel}
		{:else}
			<Copy class="h-3.5 w-3.5" aria-hidden="true" />
			{copyLabel}
		{/if}
	</button>
	<pre class="max-h-[70vh] overflow-auto p-4 pr-28 font-mono text-xs leading-relaxed text-foreground"><code>{formatted}</code></pre>
</div>
