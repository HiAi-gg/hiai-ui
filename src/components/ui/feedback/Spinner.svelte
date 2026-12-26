<script lang="ts">
	import { cn } from '../../../lib/utils.js';

	interface Props {
		size?: 'sm' | 'md' | 'lg';
		label?: string;
		class?: string;
	}

	let { size = 'md', label = 'Loading', class: className = '' }: Props = $props();
	const dim = $derived(size === 'sm' ? 'h-4 w-4 border-2' : size === 'lg' ? 'h-8 w-8 border-[3px]' : 'h-5 w-5 border-2');
</script>

<span
	role="status"
	aria-label={label}
	data-slot="spinner"
	class={cn('inline-block animate-spin rounded-full border-current border-t-transparent opacity-80', dim, className)}
></span>
