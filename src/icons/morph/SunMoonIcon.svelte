<!-- Smooth SVG morph: sun <-> moon (reduced-motion safe) -->
<script lang="ts">
	interface Props {
		dark?: boolean;
		size?: number;
		strokeWidth?: number;
		class?: string;
	}

	let {
		dark = false,
		size = 18,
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
	class="shrink-0 transition-transform duration-300 ease-out {className}"
	style={dark ? 'transform: rotate(-35deg);' : 'transform: rotate(0deg);'}
>
	{#if dark}
		<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
	{:else}
		<circle cx="12" cy="12" r="4" />
		<line x1="12" y1="2" x2="12" y2="4" />
		<line x1="12" y1="20" x2="12" y2="22" />
		<line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
		<line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
		<line x1="2" y1="12" x2="4" y2="12" />
		<line x1="20" y1="12" x2="22" y2="12" />
		<line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
		<line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
	{/if}
</svg>
