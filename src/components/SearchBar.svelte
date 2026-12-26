<script lang="ts">
	import { Search, X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		class?: string;
		/** 'inline' renders a plain search input with no modal; 'modal' renders a trigger pill that calls onOpenModal. */
		mode?: 'inline' | 'modal';
		value?: string;
		size?: 'sm' | 'default';
		onSearch?: (query: string) => void;
		onInput?: (query: string) => void;
		onOpenModal?: () => void;
		placeholder?: string;
		ariaLabel?: string;
		expandOnFocus?: boolean;
		compactClass?: string;
		expandedClass?: string;
	}

	let {
		class: className,
		mode = 'inline',
		value = $bindable(''),
		size = 'default',
		onSearch,
		onInput,
		onOpenModal,
		placeholder = 'Search...',
		ariaLabel = 'Search',
		expandOnFocus = true,
		compactClass = 'sm:w-52',
		expandedClass = 'sm:w-80',
	}: Props = $props();

	let focused = $state(false);
	let inputEl = $state<HTMLInputElement | null>(null);

	const isExpanded = $derived(expandOnFocus && (focused || value.length > 0));
	const isCompact = $derived(size === 'sm');

	function clearQuery() {
		value = '';
		onInput?.('');
		inputEl?.focus();
	}
</script>

{#if mode === 'modal'}
	<button
		type="button"
		data-slot="search-bar"
		data-mode="modal"
		onclick={() => onOpenModal?.()}
		aria-label={ariaLabel}
		class={cn(
			'inline-flex items-center gap-2 border border-border bg-card/90 text-muted-foreground transition-[width,border-color,background-color,color,box-shadow,transform] duration-200 hover:border-primary hover:bg-card hover:text-foreground active:scale-[0.98] focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
			isCompact ? 'h-8 rounded-full px-2.5 text-xs' : 'h-9 rounded-[var(--radius-control)] px-3 text-sm shadow-sm',
			expandOnFocus && 'hiai-expand-input',
			expandOnFocus && compactClass,
			className,
		)}
	>
		<Search class={cn('shrink-0', isCompact ? 'size-3.5' : 'size-4')} aria-hidden="true" />
		<span class={cn('truncate', isCompact && 'hidden md:inline')}>{placeholder}</span>
	</button>
{:else}
	<div
		data-slot="search-bar"
		data-mode="inline"
		data-expanded={isExpanded ? 'true' : 'false'}
		class={cn(
			'relative w-full max-w-full',
			expandOnFocus && 'hiai-expand-input',
			expandOnFocus && (isExpanded ? expandedClass : compactClass),
			className,
		)}
	>
		<Search
			class={cn(
				'pointer-events-none absolute top-1/2 -translate-y-1/2 transition-all duration-200',
				isCompact ? 'left-2.5 size-3.5' : 'left-3 size-4',
				focused ? 'scale-110 text-primary' : 'text-muted-foreground',
			)}
			aria-hidden="true"
		/>
		<input
			bind:this={inputEl}
			type="text"
			bind:value
			aria-label={ariaLabel}
			oninput={() => onInput?.(value)}
			onkeydown={(e: KeyboardEvent) => {
				if (e.key === 'Enter' && value.trim()) onSearch?.(value.trim());
				if (e.key === 'Escape' && value) {
					e.stopPropagation();
					value = '';
					onInput?.('');
				}
			}}
			onfocus={() => (focused = true)}
			onblur={() => (focused = false)}
			{placeholder}
			class={cn(
				'flex w-full border border-input bg-card/90 py-1 transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-muted-foreground focus-visible:border-primary focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
				isCompact
					? 'h-8 rounded-full pl-8 text-xs'
					: 'h-9 rounded-[var(--radius-control)] pl-9 text-sm shadow-sm',
				value ? (isCompact ? 'pr-7' : 'pr-9') : (isCompact ? 'pr-2.5' : 'pr-3'),
			)}
		/>
		{#if value}
			<button
				type="button"
				onclick={clearQuery}
				class={cn(
					'absolute top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-[color,background-color,transform] duration-150 hover:scale-110 hover:bg-accent hover:text-foreground active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
					isCompact ? 'right-1.5 size-4' : 'right-2 size-5',
				)}
				aria-label="Clear search"
				title="Clear search"
			>
				<X class={isCompact ? 'size-3' : 'size-3.5'} aria-hidden="true" />
			</button>
		{/if}
	</div>
{/if}
