<script lang="ts">
import { Select as SelectPrimitive } from "bits-ui";
import { cn } from "../../../lib/utils.js";

let {
	ref = $bindable(null),
	class: className,
	sideOffset = 4,
	children,
	...restProps
}: SelectPrimitive.ContentProps = $props();
</script>

<SelectPrimitive.Portal>
  <SelectPrimitive.Content
    bind:ref
    {sideOffset}
    class={cn(
      "hiai-popover-surface relative max-h-96 min-w-[8rem] overflow-hidden rounded-[var(--radius-control)] bg-popover text-popover-foreground shadow-lg",
      className
    )}
    style="z-index: var(--z-popover, 80);"
    {...restProps}
  >
    <SelectPrimitive.Viewport class="p-1">
      {#if children}
        {@render children()}
      {/if}
    </SelectPrimitive.Viewport>
  </SelectPrimitive.Content>
</SelectPrimitive.Portal>
