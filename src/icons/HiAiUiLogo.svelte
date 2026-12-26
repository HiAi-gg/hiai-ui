<!--
  @hiai-gg/hiai-ui — <HiAiUiLogo />
  Diagonal mint-teal rounded square with chunky white H whose right leg
  is a slightly tilted white pencil (eraser cap + crisp ferrule gap + barrel + tapered tip).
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
		<linearGradient id="hiai-ui-bg-{uid}" x1="6" y1="58" x2="58" y2="6" gradientUnits="userSpaceOnUse">
			<stop offset="0%" stop-color="#0B9B91" />
			<stop offset="52%" stop-color="#17B8AD" />
			<stop offset="100%" stop-color="#2DD4C6" />
		</linearGradient>
		<mask id="hiai-ui-pencil-gap-{uid}">
			<rect width="64" height="64" fill="white" />
			<rect x="36.2" y="10" width="14.6" height="44" rx="4" transform="rotate(11 43.5 32)" fill="black" />
		</mask>
	</defs>
	<rect width="64" height="64" rx="14" fill="url(#hiai-ui-bg-{uid})" />
	<!-- Left leg + crossbar with smooth inner fillets, cleanly notched around the tilted pencil -->
	<g fill="#FFFFFF" mask="url(#hiai-ui-pencil-gap-{uid})">
		<rect x="14.5" y="15" width="10.5" height="34" rx="5.25" />
		<rect x="19.5" y="26.75" width="21" height="10.5" rx="2" />
		<path d="M25 23.25 Q25 26.75 28.5 26.75 L25 26.75 Z" />
		<path d="M25 40.75 Q25 37.25 28.5 37.25 L25 37.25 Z" />
	</g>
	<!-- Right leg: slightly tilted white pencil (11 deg) -->
	<g fill="#FFFFFF" transform="rotate(11 43.5 32)">
		<!-- Rounded eraser cap -->
		<path d="M38.4 16.6 A5.1 5.1 0 0 1 48.6 16.6 L48.6 17.8 L38.4 17.8 Z" />
		<!-- Pencil barrel (2.2px ferrule gap above) -->
		<rect x="38.4" y="20" width="10.2" height="20.5" rx="1.6" />
		<!-- Tapered sharpened cone tip (1.8px collar gap above) -->
		<path d="M38.6 42.3 L48.4 42.3 L44.3 52.1 Q43.5 53.6 42.7 52.1 Z" />
	</g>
</svg>
