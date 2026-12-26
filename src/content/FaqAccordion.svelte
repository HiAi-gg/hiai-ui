<!--
  @hiai-gg/hiai-ui/content — FaqAccordion
  Clean accessible accordion with warm rounded surface cards and smooth rotating + -> × pill.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface FaqItem {
		question: string;
		answer: string;
	}

	interface Props {
		items: ReadonlyArray<FaqItem>;
		defaultOpenIndex?: number | null;
		class?: string;
	}

	let { items, defaultOpenIndex = 0, class: className = '' }: Props = $props();
	let openIndex = $state<number | null>(null);
	$effect.pre(() => {
		if (openIndex === null && defaultOpenIndex !== null && defaultOpenIndex >= 0) {
			openIndex = defaultOpenIndex;
		}
	});

	function toggle(idx: number) {
		openIndex = openIndex === idx ? -1 : idx;
	}
</script>

<div data-slot="faq-accordion" class={cn('space-y-2.5', className)}>
	{#each items as item, idx (item.question)}
		{@const isOpen = openIndex === idx}
		<div class="overflow-hidden rounded-[var(--radius-card)] border border-border bg-card">
			<h3 class="m-0">
				<button
					type="button"
					onclick={() => toggle(idx)}
					aria-expanded={isOpen}
					class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-foreground transition-colors hover:bg-muted/60 sm:text-base"
				>
					<span>{item.question}</span>
					<span
						class={cn(
							'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-background text-sm font-bold text-foreground transition-transform duration-200',
							isOpen && 'rotate-45 bg-primary text-primary-foreground border-primary',
						)}
						aria-hidden="true"
					>
						+
					</span>
				</button>
			</h3>
			{#if isOpen}
				<div class="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted-foreground">
					{item.answer}
				</div>
			{/if}
		</div>
	{/each}
</div>
