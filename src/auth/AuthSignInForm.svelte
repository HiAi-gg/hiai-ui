<!--
  @hiai-gg/hiai-ui/auth — AuthSignInForm
  Backend-agnostic email + password sign-in form styled by semantic tokens & surface styles.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Loader2 } from 'lucide-svelte';
	import { Button } from '../components/ui/button/index.js';
	import { Field } from '../components/ui/field/index.js';
	import { Input } from '../components/ui/input/index.js';
	import { cn } from '../lib/utils.js';

	interface Props {
		title?: string;
		subtitle?: string;
		emailLabel?: string;
		emailPlaceholder?: string;
		passwordLabel?: string;
		passwordPlaceholder?: string;
		submitLabel?: string;
		busyLabel?: string;
		onSignIn?: (payload: { email: string; password: string }) => Promise<{ error?: string } | void> | void;
		footer?: Snippet;
		class?: string;
	}

	let {
		title = 'Sign in',
		subtitle,
		emailLabel = 'Email',
		emailPlaceholder = 'you@example.com',
		passwordLabel = 'Password',
		passwordPlaceholder = '••••••••',
		submitLabel = 'Sign in',
		busyLabel = 'Signing in…',
		onSignIn,
		footer,
		class: className = '',
	}: Props = $props();

	let email = $state('');
	let password = $state('');
	let error = $state('');
	let busy = $state(false);

	async function handleSubmit(e: Event) {
		e.preventDefault();
		error = '';
		if (!email.trim() || !password) {
			error = 'Please enter your email and password.';
			return;
		}
		busy = true;
		try {
			const res = await onSignIn?.({ email: email.trim(), password });
			if (res && res.error) error = res.error;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Unable to sign in.';
		} finally {
			busy = false;
		}
	}
</script>

<form
	data-slot="auth-sign-in-form"
	onsubmit={handleSubmit}
	class={cn('hiai-surface w-full max-w-sm space-y-4 p-6', className)}
>
	{#if title || subtitle}
		<div class="space-y-1">
			{#if title}
				<h2 class="text-xl font-bold tracking-tight text-foreground">{title}</h2>
			{/if}
			{#if subtitle}
				<p class="text-xs text-muted-foreground">{subtitle}</p>
			{/if}
		</div>
	{/if}

	<Field label={emailLabel} forId="hiai-signin-email" required={true}>
		<Input
			id="hiai-signin-email"
			type="email"
			autocomplete="email"
			placeholder={emailPlaceholder}
			bind:value={email}
			required
		/>
	</Field>

	<Field label={passwordLabel} forId="hiai-signin-password" required={true}>
		<Input
			id="hiai-signin-password"
			type="password"
			autocomplete="current-password"
			placeholder={passwordPlaceholder}
			bind:value={password}
			required
		/>
	</Field>

	{#if error}
		<p role="alert" class="rounded-[var(--radius-control)] border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
			{error}
		</p>
	{/if}

	<Button type="submit" disabled={busy} class="w-full">
		{#if busy}
			<Loader2 class="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
			{busyLabel}
		{:else}
			{submitLabel}
		{/if}
	</Button>

	{#if footer}
		<div class="pt-1 text-center text-xs text-muted-foreground">
			{@render footer()}
		</div>
	{/if}
</form>
