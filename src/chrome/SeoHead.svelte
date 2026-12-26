<!--
  @hiai-gg/hiai-ui/chrome — SeoHead (SSR-friendly meta + OpenGraph + canonical)
-->
<script lang="ts">
	interface Props {
		title: string;
		description?: string;
		canonical?: string;
		image?: string;
		locale?: string;
		robots?: string;
		jsonLd?: Record<string, unknown> | ReadonlyArray<Record<string, unknown>>;
	}

	let {
		title,
		description,
		canonical,
		image,
		locale,
		robots,
		jsonLd,
	}: Props = $props();

	const ldJsonString = $derived(jsonLd ? JSON.stringify(jsonLd) : null);
</script>

<svelte:head>
	<title>{title}</title>
	{#if description}
		<meta name="description" content={description} />
		<meta property="og:description" content={description} />
	{/if}
	<meta property="og:title" content={title} />
	{#if canonical}
		<link rel="canonical" href={canonical} />
		<meta property="og:url" content={canonical} />
	{/if}
	{#if image}
		<meta property="og:image" content={image} />
	{/if}
	{#if locale}
		<meta property="og:locale" content={locale} />
	{/if}
	{#if robots}
		<meta name="robots" content={robots} />
	{/if}
	{#if ldJsonString}
		{@html `<script type="application/ld+json">${ldJsonString}</script>`}
	{/if}
</svelte:head>
