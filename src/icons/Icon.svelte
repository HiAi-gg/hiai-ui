<!--
  @hiai-gg/hiai-ui — <Icon />
  Unified icon wrapper supporting Lucide v1, @jis3r/icons animated icons, or any Svelte 5 icon component.
  Respects `prefers-reduced-motion` when `animated` is used.
-->
<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		icon: Component<{
			size?: number | string;
			strokeWidth?: number | string;
			animate?: boolean;
			class?: string;
		}>;
		size?: number;
		strokeWidth?: number;
		animated?: boolean;
		label?: string;
		class?: string;
	}

	let {
		icon,
		size = 18,
		strokeWidth = 2,
		animated = false,
		label,
		class: className = '',
	}: Props = $props();

	const Comp = $derived(icon);
</script>

<span
	class="inline-flex shrink-0 items-center justify-center {className}"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
>
	<Comp {size} {strokeWidth} animate={animated || undefined} class="shrink-0" />
</span>
