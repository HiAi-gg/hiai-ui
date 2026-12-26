<!--
  @hiai-gg/hiai-ui/sections — ProblemSolutionSection
  Two-column before/after comparison section.
-->
<script lang="ts">
	import { CheckCircle2, XCircle } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		title?: string;
		subtitle?: string;
		problemTitle?: string;
		solutionTitle?: string;
		problems: ReadonlyArray<string>;
		solutions: ReadonlyArray<string>;
		class?: string;
	}

	let {
		title,
		subtitle,
		problemTitle = 'Before',
		solutionTitle = 'After',
		problems,
		solutions,
		class: className = '',
	}: Props = $props();
</script>

<section data-slot="problem-solution-section" class={cn('space-y-5', className)}>
	{#if title || subtitle}
		<div class="max-w-2xl space-y-1">
			{#if title}
				<h2 class="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h2>
			{/if}
			{#if subtitle}
				<p class="text-sm text-muted-foreground">{subtitle}</p>
			{/if}
		</div>
	{/if}

	<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
		<div data-slot="card" class="hiai-surface space-y-3 p-5">
			<h3 class="text-sm font-bold uppercase tracking-wider text-destructive">{problemTitle}</h3>
			<ul class="m-0 list-none space-y-2 p-0 text-sm text-muted-foreground">
				{#each problems as p (p)}
					<li class="flex items-start gap-2">
						<XCircle class="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
						<span>{p}</span>
					</li>
				{/each}
			</ul>
		</div>

		<div data-slot="card" class="hiai-surface space-y-3 p-5 ring-1 ring-primary/30">
			<h3 class="text-sm font-bold uppercase tracking-wider text-primary">{solutionTitle}</h3>
			<ul class="m-0 list-none space-y-2 p-0 text-sm text-foreground">
				{#each solutions as s (s)}
					<li class="flex items-start gap-2">
						<CheckCircle2 class="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
						<span>{s}</span>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</section>
