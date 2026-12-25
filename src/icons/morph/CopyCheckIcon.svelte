<!-- Smooth SVG transition: copy <-> checkmark (reduced-motion safe) -->
<script lang="ts">
	interface Props {
		copied?: boolean;
		size?: number;
		strokeWidth?: number;
		class?: string;
	}

	let {
		copied = false,
		size = 16,
		strokeWidth = 2,
		class: className = '',
	}: Props = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width={strokeWidth}
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class="shrink-0 transition-transform duration-200 ease-out {className}"
	style={copied ? 'transform: scale(1.08);' : 'transform: scale(1);'}
>
	{#if copied}
		<polyline points="20 6 9 17 4 12" />
	{:else}
		<rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
		<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
	{/if}
</svg>
