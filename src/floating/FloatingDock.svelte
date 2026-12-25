<!--
  @hiai-gg/hiai-ui — FloatingDock
  Single coordinated fixed stack for ScrollToTop, FloatingContacts, and ChatWidget.
  Automatically clears `--bottom-nav-offset` (published by MobileBottomDock) and safe-area insets
  so floating widgets NEVER overlap each other or bottom navigation.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		position?: 'bottom-right' | 'bottom-left';
		children?: Snippet;
		class?: string;
	}

	let {
		position = 'bottom-right',
		children,
		class: className = '',
	}: Props = $props();
</script>

<div
	data-slot="floating-dock"
	data-position={position}
	class={cn(
		'pointer-events-none fixed z-[var(--z-floating)] flex flex-col items-end gap-2.5',
		position === 'bottom-left' ? 'left-4 items-start' : 'right-4 items-end',
		className,
	)}
	style="bottom: calc(1rem + var(--bottom-nav-offset, 0px) + env(safe-area-inset-bottom));"
>
	{@render children?.()}
</div>
