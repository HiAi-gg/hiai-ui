<script lang="ts">
	import { cn } from '../../../lib/utils.js';

	interface Props {
		message?: string | null;
		id?: string;
		class?: string;
	}

	let { message, id, class: className = '' }: Props = $props();
</script>

{#if message}
	<p {id} role="alert" data-slot="field-error" class={cn('mt-1 text-xs font-medium text-destructive', className)}>
		{message}
	</p>
{/if}
