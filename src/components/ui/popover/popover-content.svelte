<script lang="ts">
import { Popover as PopoverPrimitive } from "bits-ui";
import { cn } from "../../../lib/utils.js";

let {
	ref = $bindable(null),
	class: className,
	sideOffset = 4,
	children,
	...restProps
}: PopoverPrimitive.ContentProps = $props();
</script>

<PopoverPrimitive.Portal>
  <PopoverPrimitive.Content
    bind:ref
    {sideOffset}
    class={cn(
      "hiai-popover-surface w-72 rounded-[var(--radius-card)] bg-popover p-4 text-popover-foreground shadow-lg outline-none",
      className
    )}
    style="z-index: var(--z-popover, 80);"
    {...restProps}
  >
    {#if children}
      {@render children()}
    {/if}
  </PopoverPrimitive.Content>
</PopoverPrimitive.Portal>
