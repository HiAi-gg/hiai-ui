<!--
  @hiai-gg/hiai-ui — <HiAiUiLogo />
  Matches the HiAi-Post family mark: vibrant diagonal mint-teal rounded square,
  chunky pill-rounded white H, and signature detached top-right white UI tile cutout.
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
		<mask id="hiai-ui-cut-{uid}">
			<rect width="64" height="64" fill="white" />
			<rect x="35.3" y="8.6" width="18.2" height="18.2" rx="5.4" transform="rotate(14 44.4 17.7)" fill="black" />
		</mask>
	</defs>
	<rect width="64" height="64" rx="14" fill="url(#hiai-ui-bg-{uid})" />
	<g fill="#FFFFFF" mask="url(#hiai-ui-cut-{uid})">
		<rect x="15.5" y="15.5" width="10.5" height="33" rx="5.25" />
		<rect x="38" y="23.5" width="10.5" height="25" rx="5.25" />
		<rect x="20" y="26.75" width="24" height="10.5" rx="2" />
		<path d="M26 23.25 Q26 26.75 29.5 26.75 L26 26.75 Z" />
		<path d="M26 40.75 Q26 37.25 29.5 37.25 L26 37.25 Z" />
		<path d="M38 40.75 Q38 37.25 34.5 37.25 L38 37.25 Z" />
	</g>
	<rect x="38.1" y="11.4" width="12.6" height="12.6" rx="3.4" transform="rotate(14 44.4 17.7)" fill="#FFFFFF" />
</svg>
