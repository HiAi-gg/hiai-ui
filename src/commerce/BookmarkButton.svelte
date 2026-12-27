<!--
  @hiai-gg/hiai-ui/commerce — BookmarkButton (save/bookmark toggle)
-->
<script lang="ts">
	import { Bookmark } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		saved?: boolean;
		onToggle?: () => void;
		label?: string;
		class?: string;
	}

	let {
		saved = false,
		onToggle,
		label = 'Save',
		class: className = '',
	}: Props = $props();
</script>

<button
	type="button"
	aria-pressed={saved}
	aria-label={label}
	onclick={onToggle}
	data-slot="bookmark-button"
	class={cn(
		'inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
		saved && 'border-primary text-primary',
		className,
	)}
>
	<Bookmark class={cn('h-4 w-4', saved && 'fill-current')} aria-hidden="true" />
</button>
