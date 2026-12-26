<script lang="ts">
import { Select as SelectPrimitive } from "bits-ui";
import { Check } from "lucide-svelte";
import { cn } from "../../../lib/utils.js";
import type { Snippet } from "svelte";

let {
	ref = $bindable(null),
	class: className,
	label,
	value,
	children: childProp,
	...restProps
}: Omit<SelectPrimitive.ItemProps, "children"> & { children?: Snippet } = $props();
</script>

<SelectPrimitive.Item
  bind:ref
  {value}
  {label}
  class={cn(
    "relative flex w-full cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius-control)-2px)] px-2.5 py-1.5 pr-8 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0",
    className
  )}
  {...restProps}
>
  {#snippet children({ selected })}
    {#if childProp}
      {@render childProp()}
    {:else}
      <span class="truncate">{label ?? value}</span>
    {/if}
    {#if selected}
      <span class="absolute right-2 flex h-3.5 w-3.5 items-center justify-center text-primary">
        <Check class="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    {/if}
  {/snippet}
</SelectPrimitive.Item>
