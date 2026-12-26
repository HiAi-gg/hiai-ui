<!--
  @hiai-gg/hiai-ui/chrome — SeoHead (SSR-friendly meta + OpenGraph + Twitter Card + canonical + JSON-LD)
-->
<script lang="ts">
	interface Props {
		title: string;
		description?: string;
		canonical?: string;
		image?: string;
		ogImage?: string;
		ogType?: string;
		ogTitle?: string;
		ogDescription?: string;
		siteName?: string;
		locale?: string;
		robots?: string;
		twitterCard?: 'summary' | 'summary_large_image' | 'app' | 'player' | string;
		twitterSite?: string;
		jsonLd?: Record<string, unknown> | ReadonlyArray<Record<string, unknown>>;
	}

	let {
		title,
		description,
		canonical,
		image,
		ogImage,
		ogType = 'website',
		ogTitle,
		ogDescription,
		siteName,
		locale,
		robots,
		twitterCard = 'summary_large_image',
		twitterSite,
		jsonLd,
	}: Props = $props();

	const resolvedImage = $derived(ogImage ?? image);
	const resolvedOgTitle = $derived(ogTitle || title);
	const resolvedOgDesc = $derived(ogDescription || description);
	const ldJsonString = $derived(jsonLd ? JSON.stringify(jsonLd) : null);
</script>

<svelte:head>
	<title>{title}</title>
	{#if description}
		<meta name="description" content={description} />
	{/if}
	{#if canonical}
		<link rel="canonical" href={canonical} />
		<meta property="og:url" content={canonical} />
	{/if}
	<meta property="og:type" content={ogType} />
	<meta property="og:title" content={resolvedOgTitle} />
	{#if resolvedOgDesc}
		<meta property="og:description" content={resolvedOgDesc} />
	{/if}
	{#if siteName}
		<meta property="og:site_name" content={siteName} />
	{/if}
	{#if resolvedImage}
		<meta property="og:image" content={resolvedImage} />
	{/if}
	{#if locale}
		<meta property="og:locale" content={locale} />
	{/if}
	<meta name="twitter:card" content={twitterCard} />
	<meta name="twitter:title" content={resolvedOgTitle} />
	{#if resolvedOgDesc}
		<meta name="twitter:description" content={resolvedOgDesc} />
	{/if}
	{#if resolvedImage}
		<meta name="twitter:image" content={resolvedImage} />
	{/if}
	{#if twitterSite}
		<meta name="twitter:site" content={twitterSite} />
	{/if}
	{#if robots}
		<meta name="robots" content={robots} />
	{/if}
	{#if ldJsonString}
		{@html `<script type="application/ld+json">${ldJsonString}</script>`}
	{/if}
</svelte:head>
