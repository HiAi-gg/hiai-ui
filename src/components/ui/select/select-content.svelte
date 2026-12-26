<script lang="ts">
import { Select as SelectPrimitive } from "bits-ui";
import { getPortalTarget } from "../../../lib/portal.js";
import { cn } from "../../../lib/utils.js";

let {
	ref = $bindable(null),
	class: className,
	sideOffset = 4,
	collisionPadding = 8,
	avoidCollisions = true,
	children,
	...restProps
}: SelectPrimitive.ContentProps = $props();

const getScopedTarget = getPortalTarget();
</script>

<SelectPrimitive.Portal to={getScopedTarget?.() ?? undefined}>
  <SelectPrimitive.Content
    bind:ref
    {sideOffset}
    {collisionPadding}
    {avoidCollisions}
    data-slot="select-content"
    class={cn(
      "hiai-popover-surface relative max-h-80 min-w-[8rem] overflow-hidden rounded-[var(--radius-control)] bg-popover text-popover-foreground shadow-lg",
      className
    )}
    style="z-index: var(--z-modal-popover, 110);"
    {...restProps}
  >
    <SelectPrimitive.Viewport class="max-h-72 overflow-y-auto overscroll-contain p-1">
      {#if children}
        {@render children()}
      {/if}
    </SelectPrimitive.Viewport>
  </SelectPrimitive.Content>
</SelectPrimitive.Portal>
