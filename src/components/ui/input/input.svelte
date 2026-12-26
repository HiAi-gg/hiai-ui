<script lang="ts">
import type { HTMLInputAttributes } from "svelte/elements";
import { cn } from "../../../lib/utils.js";
import type { WithElementRef } from "../../../lib/utils.js";

let {
	ref = $bindable(null),
	class: className,
	value = $bindable(""),
	expandOnFocus = false,
	...restProps
}: WithElementRef<HTMLInputAttributes> & { expandOnFocus?: boolean } = $props();
</script>

<input
  bind:this={ref}
  bind:value
  data-expand-on-focus={expandOnFocus ? "true" : undefined}
  class={cn(
    "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-[width,max-width,border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive",
    expandOnFocus && "hiai-expand-input max-w-full sm:w-52 sm:focus-visible:w-72",
    className
  )}
  {...restProps}
/>
