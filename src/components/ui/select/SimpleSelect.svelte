<!--
  @hiai-gg/hiai-ui — SimpleSelect
  Single-line prop-driven wrapper over Bits UI Select (all 11 surface styles, portals, keyboard nav).
-->
<script lang="ts">
	import { ChevronsUpDown } from 'lucide-svelte';
	import { Select as SelectPrimitive } from 'bits-ui';
	import Content from './select-content.svelte';
	import Item from './select-item.svelte';
	import Trigger from './select-trigger.svelte';
	import { cn } from '../../../lib/utils.js';

	export interface SimpleSelectOption {
		value: string;
		label: string;
		disabled?: boolean;
	}

	interface Props {
		value?: string;
		options: ReadonlyArray<SimpleSelectOption>;
		label?: string;
		placeholder?: string;
		error?: string;
		disabled?: boolean;
		id?: string;
		name?: string;
		ariaLabel?: string;
		size?: 'sm' | 'md';
		class?: string;
		onValueChange?: (value: string) => void;
		onchange?: (value: string) => void;
	}

	let {
		value = $bindable(''),
		options,
		label,
		placeholder = 'Select…',
		error,
		disabled = false,
		id,
		name,
		ariaLabel,
		size = 'md',
		class: className = '',
		onValueChange,
		onchange,
	}: Props = $props();

	const autoId = `hiai-simple-select-${Math.random().toString(36).slice(2, 9)}`;
	const controlId = $derived(id ?? autoId);
	const errorId = $derived(error ? `${controlId}-error` : undefined);
	const selectedLabel = $derived(
		options.find((opt) => opt.value === value)?.label ?? placeholder,
	);
	const hasSelection = $derived(options.some((opt) => opt.value === value));

	function handleValueChange(next: string) {
		value = next;
		onValueChange?.(next);
		onchange?.(next);
	}
</script>

<div class={cn('w-full space-y-1.5', className)} data-slot="simple-select">
	{#if label}
		<label for={controlId} class="block text-xs font-medium text-foreground">
			{label}
		</label>
	{/if}

	<SelectPrimitive.Root
		type="single"
		{disabled}
		{name}
		value={value}
		onValueChange={handleValueChange}
	>
		<Trigger
			id={controlId}
			aria-label={ariaLabel ?? label}
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={errorId}
			class={cn(
				'w-full gap-2',
				size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-9 px-3 text-sm',
				!hasSelection && 'text-muted-foreground',
				error && 'border-destructive focus:ring-destructive',
			)}
		>
			<span class="truncate text-left">{selectedLabel}</span>
			<ChevronsUpDown class="h-4 w-4 shrink-0 opacity-50" aria-hidden="true" />
		</Trigger>
		<Content>
			{#each options as opt (opt.value)}
				<Item value={opt.value} label={opt.label} disabled={opt.disabled} />
			{/each}
		</Content>
	</SelectPrimitive.Root>

	{#if error}
		<p id={errorId} role="alert" class="text-xs font-medium text-destructive">{error}</p>
	{/if}
</div>
