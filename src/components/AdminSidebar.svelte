<script lang="ts">
import { page } from '$app/state';
import type { Component, Snippet } from 'svelte';
import { PanelLeftOpen, PanelLeftClose, CircleHelp } from 'lucide-svelte';
import type { NavGroup } from '../lib/types.js';
import { findActiveNavHref, normalizeNavPath } from '../lib/nav-active.js';

type NavIcon = unknown;

let {
	groups = [],
	collapsed = false,
	appName = 'hiai',
	onToggle,
	logoHref = '/',
	version,
	poweredByLabel,
	poweredByHref,
	iconMap,
	footer,
}: {
	groups: NavGroup[];
	collapsed?: boolean;
	appName?: string;
	onToggle?: () => void;
	logoHref?: string;
	version?: string;
	poweredByLabel?: string | null;
	poweredByHref?: string | null;
	iconMap?: Record<string, Component>;
	footer?: Snippet;
} = $props();

const activeHref = $derived(findActiveNavHref(page.url.pathname, groups));
const showPoweredBy = $derived(Boolean(poweredByLabel && poweredByHref));
const showFooter = $derived(Boolean(version || showPoweredBy || footer));

/**
 * Resolves a {@link NavIcon} to a Svelte component, or `undefined` if the
 * value is a plain string (e.g. an emoji) that should be rendered as text.
 *
 * Resolution order:
 *   1. Svelte component (function or class constructor)
 *   2. String key looked up in caller-provided `iconMap` (exact or PascalCase)
 */
function resolveIcon(icon: NavIcon | undefined): Component | undefined {
	if (!icon) return undefined;
	if (typeof icon === 'function') return icon as unknown as Component;
	if (typeof icon === 'string' && iconMap) {
		if (iconMap[icon]) return iconMap[icon];
		const pascal = icon
			.split(/[-_\s]+/)
			.map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
			.join('');
		if (iconMap[pascal]) return iconMap[pascal];
	}
	return undefined;
}

/** True if the icon should be rendered as inline text (emoji / legacy). */
function isTextIcon(icon: NavIcon | undefined): boolean {
	return typeof icon === 'string' && resolveIcon(icon) === undefined;
}
</script>

<aside
	class="relative flex flex-col border-r border-border bg-card text-card-foreground transition-[width] duration-200"
	class:w-64={!collapsed}
	class:w-16={collapsed}
>
	{#if onToggle}
		<button
			type="button"
			onclick={onToggle}
			class="absolute -right-3 top-4 z-50 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
		>
			{#if collapsed}
				<PanelLeftOpen class="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
			{:else}
				<PanelLeftClose class="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
			{/if}
		</button>
	{/if}
	<div class="flex h-14 items-center border-b border-border px-4">
		<a href={logoHref} class="flex items-center gap-2 no-underline">
			<div class="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
				{appName.charAt(0).toUpperCase()}
			</div>
			{#if !collapsed}
				<span class="text-sm font-semibold tracking-tight text-foreground">{appName}</span>
			{/if}
		</a>
	</div>

	<nav class="flex-1 space-y-4 overflow-y-auto p-2">
		{#each groups as group (group.label ?? JSON.stringify(group.items))}
			{#if group.label && !collapsed}
				<div class="flex items-center gap-2 px-3 pt-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground first:pt-0">
					{#if group.icon}
						{@const GroupIcon = resolveIcon(group.icon)}
						{#if GroupIcon}
							<GroupIcon class="h-3.5 w-3.5 text-muted-foreground" strokeWidth={2} />
						{:else if isTextIcon(group.icon)}
							<span class="text-muted-foreground" aria-hidden="true">{group.icon}</span>
						{/if}
					{/if}
					<span>{group.label}</span>
				</div>
			{/if}
			<div class="space-y-0.5">
				{#each group.items as item (item.href + item.label)}
					{@const active =
						!item.disabled &&
						!item.comingSoon &&
						activeHref !== null &&
						normalizeNavPath(item.href) === activeHref}
					{@const IconComponent = resolveIcon(item.icon)}
					<a
						href={item.disabled || item.comingSoon ? undefined : item.href}
						aria-disabled={item.disabled || item.comingSoon ? 'true' : undefined}
						aria-current={active ? 'page' : undefined}
						class="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors"
						class:bg-accent={active}
						class:text-accent-foreground={active}
						class:text-muted-foreground={!active && !item.comingSoon && !item.disabled}
						class:opacity-60={item.comingSoon || item.disabled}
						class:cursor-not-allowed={item.comingSoon || item.disabled}
						class:hover:bg-muted={!active && !item.comingSoon && !item.disabled}
						class:hover:text-foreground={!active && !item.comingSoon && !item.disabled}
						title={item.label}
					>
						{#if IconComponent}
							<IconComponent class="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
						{:else if isTextIcon(item.icon)}
							<span class="shrink-0 text-base" aria-hidden="true">{item.icon}</span>
						{/if}
						{#if !collapsed}
							<span class="flex-1 truncate">{item.label}</span>
							{#if item.comingSoon}
								<span class="rounded-full border border-warning/30 bg-warning/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warning">
									Soon
								</span>
							{:else if item.badge !== undefined}
								<span class="rounded-full bg-primary px-1.5 py-0.5 text-xs text-primary-foreground">
									{item.badge}
								</span>
							{/if}
						{/if}
					</a>
				{/each}
			</div>
		{/each}
	</nav>

	{#if showFooter}
		<div class="border-t border-border p-3" data-testid="sidebar-footer">
			{#if footer}
				{@render footer()}
			{/if}
			{#if version && !collapsed}
				<p class="text-[10px] font-medium tracking-wide text-muted-foreground" title="App version">
					v{version}
				</p>
			{/if}
			{#if showPoweredBy && poweredByHref}
				<a
					href={poweredByHref}
					target="_blank"
					rel="noopener noreferrer"
					class="mt-1 inline-flex items-center gap-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground"
				>
					<span class={collapsed ? 'sr-only' : ''}>{poweredByLabel}</span>
					{#if collapsed}
						<CircleHelp class="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
					{/if}
				</a>
			{/if}
		</div>
	{/if}
</aside>
