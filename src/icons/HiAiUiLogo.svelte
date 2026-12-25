<!--
  @hiai-gg/hiai-ui — <HiAiUiLogo />
  Crisp geometric vector logo mark matching the HiAi-UI obsidian + mint-teal (#20B2AA) / violet (#9932CC) emblem.
-->
<script lang="ts">
	interface Props {
		size?: number;
		class?: string;
		label?: string;
	}

	let {
		size = 28,
		class: className = '',
		label = 'HiAi-UI',
	}: Props = $props();

	const uid = Math.random().toString(36).slice(2, 8);
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 64 64"
	fill="none"
	xmlns="http://www.w3.org/2000/svg"
	role="img"
	aria-label={label}
	class="shrink-0 {className}"
>
	<defs>
		<linearGradient id="hiai-ui-grad-{uid}" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
			<stop offset="0%" stop-color="#2DD4BF" />
			<stop offset="48%" stop-color="#4F86F7" />
			<stop offset="100%" stop-color="#A855F7" />
		</linearGradient>
		<linearGradient id="hiai-ui-top-{uid}" x1="12" y1="12" x2="52" y2="28" gradientUnits="userSpaceOnUse">
			<stop offset="0%" stop-color="#5EEAD4" />
			<stop offset="100%" stop-color="#C084FC" />
		</linearGradient>
	</defs>
	<rect width="64" height="64" rx="16" fill="#0E1016" />
	<rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.25" stroke="white" stroke-opacity="0.12" stroke-width="1.5" />
	<!-- Left prism pillar -->
	<path d="M16 18L22 14.5L28 18V27L22 30.5L16 27V18Z" fill="url(#hiai-ui-top-{uid})" />
	<path d="M16 34L22 30.5L28 34V46L22 49.5L16 46V34Z" fill="url(#hiai-ui-grad-{uid})" />
	<!-- Right prism pillar -->
	<path d="M36 18L42 14.5L48 18V27L42 30.5L36 27V18Z" fill="url(#hiai-ui-top-{uid})" />
	<path d="M36 34L42 30.5L48 34V46L42 49.5L36 46V34Z" fill="url(#hiai-ui-grad-{uid})" />
	<!-- Interlocking bridge forming H -->
	<path d="M22 30.5L28 27H36L42 30.5L36 34H28L22 30.5Z" fill="#0E1016" />
	<path d="M22 30.5L28 26.8H42L36 31.2H22V30.5Z" fill="url(#hiai-ui-top-{uid})" />
	<path d="M28 33.8H42L36 37.5H22L28 33.8Z" fill="url(#hiai-ui-grad-{uid})" />
</svg>
