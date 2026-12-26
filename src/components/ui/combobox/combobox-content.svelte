<script lang="ts">
import { Combobox as ComboboxPrimitive } from "bits-ui";
import { cn } from "../../../lib/utils.js";

let {
	ref = $bindable(null),
	class: className,
	sideOffset = 4,
	children,
	...restProps
}: ComboboxPrimitive.ContentProps = $props();
</script>

<ComboboxPrimitive.Portal>
  <ComboboxPrimitive.Content
    bind:ref
    {sideOffset}
    class={cn(
      "hiai-popover-surface relative max-h-96 min-w-[8rem] overflow-hidden rounded-[var(--radius-control)] bg-popover text-popover-foreground shadow-lg",
      className
    )}
    style="z-index: var(--z-popover, 80);"
    {...restProps}
  >
    <ComboboxPrimitive.Viewport class="p-1">
      {#if children}
        {@render children()}
      {/if}
    </ComboboxPrimitive.Viewport>
  </ComboboxPrimitive.Content>
</ComboboxPrimitive.Portal>
