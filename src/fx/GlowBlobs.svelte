<!--
  @hiai-gg/hiai-ui/fx — GlowBlobs (ambient CSS-only glow backdrop, zero WebGL required)
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	interface Props {
		class?: string;
	}

	let { class: className = '' }: Props = $props();
</script>

<div
	aria-hidden="true"
	data-slot="fx-glow-blobs"
	class={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
>
	<div
		class="absolute -left-24 -top-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
		style="background: var(--primary);"
	></div>
	<div
		class="absolute -bottom-24 -right-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
		style="background: var(--ring);"
	></div>
</div>
