import type { HTMLButtonAttributes } from "svelte/elements";
import { tv, type VariantProps } from "tailwind-variants";
import type { WithElementRef } from "../../../lib/utils.js";

export const buttonVariants = tv({
	base: "hiai-btn-motion inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 disabled:transform-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-200",
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground shadow hover:bg-primary/90 hover:shadow-md",
			destructive:
				"bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 hover:shadow-md",
			outline:
				"border border-input bg-background shadow-sm hover:border-primary/60 hover:bg-accent hover:text-accent-foreground hover:shadow-sm",
			secondary:
				"bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 hover:shadow-sm",
			ghost: "hover:bg-accent hover:text-accent-foreground",
			link: "text-primary underline-offset-4 hover:underline",
		},
		size: {
			default: "h-9 px-4 py-2",
			sm: "h-8 rounded-md px-3 text-xs",
			lg: "h-10 rounded-md px-8",
			icon: "h-9 w-9",
		},
	},
	defaultVariants: {
		variant: "default",
		size: "default",
	},
});

export type ButtonVariant = VariantProps<typeof buttonVariants>["variant"];
export type ButtonSize = VariantProps<typeof buttonVariants>["size"];

export type ButtonProps = WithElementRef<HTMLButtonAttributes> & {
	variant?: ButtonVariant;
	size?: ButtonSize;
	href?: string;
};

export { default as Button } from "./button.svelte";
