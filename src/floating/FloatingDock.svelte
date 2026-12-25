<!--
  @hiai-gg/hiai-ui — FloatingDock
  Single coordinated fixed stack for ScrollToTop, FloatingContacts, and ChatWidget.
  Automatically clears BOTH `--bottom-nav-offset` (MobileBottomDock) and `--compare-tray-offset`
  (CompareTray) plus safe-area insets so floating controls NEVER collide on any viewport.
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
		'pointer-events-none fixed flex flex-col gap-2.5 transition-[bottom] duration-200 ease-out',
		position === 'bottom-left' ? 'left-4 items-start' : 'right-4 items-end',
		className,
	)}
	style="z-index: var(--z-floating, 50); bottom: calc(1rem + var(--bottom-nav-offset, 0px) + var(--compare-tray-offset, 0px) + env(safe-area-inset-bottom));"
>
	{@render children?.()}
</div>
