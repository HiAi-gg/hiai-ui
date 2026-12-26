<!--
  @hiai-gg/hiai-ui — FloatingDock
  Single coordinated fixed stack for ScrollToTop, FloatingContacts, and ChatWidget.
  Automatically clears BOTH `--bottom-nav-offset` (MobileBottomDock) and `--compare-tray-offset`
  (CompareTray) plus safe-area insets so floating controls NEVER collide on any viewport.
-->
<script lang="ts" module>
	export type FloatingDockPosition = 'bottom-right' | 'bottom-left';
	const FLOATING_DOCK_POSITION_KEY = Symbol('hiai-floating-dock-position');

	import { getContext } from 'svelte';

	export function getFloatingDockPosition(): (() => FloatingDockPosition) | undefined {
		try {
			return getContext<(() => FloatingDockPosition) | undefined>(FLOATING_DOCK_POSITION_KEY);
		} catch {
			return undefined;
		}
	}
</script>

<script lang="ts">
	import { setContext, type Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		position?: FloatingDockPosition;
		children?: Snippet;
		class?: string;
	}

	let {
		position = 'bottom-right',
		children,
		class: className = '',
	}: Props = $props();

	setContext(FLOATING_DOCK_POSITION_KEY, () => position);
</script>

<div
	data-slot="floating-dock"
	data-position={position}
	class={cn(
		'pointer-events-none fixed flex flex-col gap-2.5 transition-[bottom] duration-200 ease-out',
		position === 'bottom-left' ? 'left-4 items-start' : 'right-4 items-end',
		className,
	)}
	style="z-index: var(--z-floating, 50); bottom: calc(1rem + var(--bottom-nav-offset, 0px) + var(--compare-tray-offset, 0px) + var(--cookie-banner-offset, 0px) + env(safe-area-inset-bottom));"
>
	{@render children?.()}
</div>
