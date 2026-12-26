<!-- Smooth SVG morph: hamburger menu <-> close X (reduced-motion safe) -->
<script lang="ts">
	interface Props {
		open?: boolean;
		size?: number;
		strokeWidth?: number;
		class?: string;
	}

	let {
		open = false,
		size = 20,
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
	class="shrink-0 {className}"
>
	<line
		x1="4" y1="6" x2="20" y2="6"
		class="origin-center transition-transform duration-200 ease-out"
		style={open ? 'transform: translateY(6px) rotate(45deg);' : ''}
	/>
	<line
		x1="4" y1="12" x2="20" y2="12"
		class="transition-opacity duration-150"
		style={open ? 'opacity: 0;' : 'opacity: 1;'}
	/>
	<line
		x1="4" y1="18" x2="20" y2="18"
		class="origin-center transition-transform duration-200 ease-out"
		style={open ? 'transform: translateY(-6px) rotate(-45deg);' : ''}
	/>
</svg>
