<!--
  @hiai-gg/hiai-ui/chrome — PrivacyDataPanel
  Reusable Privacy, Data Export & Danger Zone Account Deletion panel
  modeled after DocsMint's PrivacyDataSettings UX (OSS-clean, callback-driven).
-->
<script lang="ts">
	import { AlertTriangle, Download, Loader2, ShieldAlert, Trash2, CheckCircle2 } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface PrivacySummaryItem {
		label: string;
		value: string | number;
	}

	export interface PrivacyBlocker {
		id: string;
		title: string;
		detail?: string;
	}

	interface Props {
		appName?: string;
		expectedEmail?: string;
		confirmationPhrase?: string;
		summaryItems?: ReadonlyArray<PrivacySummaryItem>;
		blockers?: ReadonlyArray<PrivacyBlocker>;
		onExport?: () => Promise<void> | void;
		onDelete?: (payload: { email: string; phrase: string }) => Promise<void> | void;
		exportLabel?: string;
		deleteLabel?: string;
		class?: string;
	}

	let {
		appName = 'HiAi App',
		expectedEmail = 'user@example.com',
		confirmationPhrase = 'DELETE MY ACCOUNT',
		summaryItems = [],
		blockers = [],
		onExport,
		onDelete,
		exportLabel = 'Request data export',
		deleteLabel = 'Permanently delete account & data',
		class: className = '',
	}: Props = $props();

	let emailInput = $state('');
	let phraseInput = $state('');
	let ackIrreversible = $state(false);
	let ackTerminate = $state(false);

	let exporting = $state(false);
	let exportStatus = $state<'idle' | 'ok' | 'error'>('idle');
	let deleting = $state(false);
	let deleteStatus = $state<'idle' | 'ok' | 'error'>('idle');
	let errorMsg = $state('');

	const hasBlockers = $derived(blockers.length > 0);
	const emailMatches = $derived(
		emailInput.trim().toLowerCase() === expectedEmail.trim().toLowerCase() && expectedEmail.trim().length > 0,
	);
	const phraseMatches = $derived(phraseInput.trim() === confirmationPhrase);
	const canDelete = $derived(
		!hasBlockers && !deleting && emailMatches && phraseMatches && ackIrreversible && ackTerminate,
	);

	async function handleExport() {
		if (exporting) return;
		exporting = true;
		exportStatus = 'idle';
		errorMsg = '';
		try {
			await onExport?.();
			exportStatus = 'ok';
		} catch (err) {
			exportStatus = 'error';
			errorMsg = err instanceof Error ? err.message : 'Export request failed';
		} finally {
			exporting = false;
		}
	}

	async function handleDelete(e: SubmitEvent) {
		e.preventDefault();
		if (!canDelete) return;
		deleting = true;
		deleteStatus = 'idle';
		errorMsg = '';
		try {
			await onDelete?.({ email: emailInput.trim(), phrase: phraseInput.trim() });
			deleteStatus = 'ok';
			emailInput = '';
			phraseInput = '';
			ackIrreversible = false;
			ackTerminate = false;
		} catch (err) {
			deleteStatus = 'error';
			errorMsg = err instanceof Error ? err.message : 'Deletion request failed';
		} finally {
			deleting = false;
		}
	}
</script>

<div class={cn('space-y-5', className)} data-slot="privacy-data-panel">
	{#if summaryItems.length > 0}
		<div class="space-y-2">
			<div class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Data Footprint</div>
			<div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
				{#each summaryItems as item (item.label)}
					<div class="hiai-surface rounded-[var(--radius-control)] px-3.5 py-2.5">
						<div class="font-mono text-lg font-extrabold tabular-nums text-foreground">{item.value}</div>
						<div class="text-[11px] text-muted-foreground">{item.label}</div>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<div class="hiai-surface flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
		<div class="space-y-0.5">
			<div class="text-sm font-semibold text-foreground">Export Your Data</div>
			<p class="text-xs text-muted-foreground">
				Download a portable archive of your {appName} profile, preferences, and saved items before making changes.
			</p>
		</div>
		<button
			type="button"
			disabled={exporting}
			onclick={handleExport}
			class="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-accent disabled:opacity-60"
		>
			{#if exporting}
				<Loader2 class="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
			{:else}
				<Download class="h-3.5 w-3.5" aria-hidden="true" />
			{/if}
			<span>{exportLabel}</span>
		</button>
	</div>

	{#if exportStatus === 'ok'}
		<div class="flex items-center gap-2 rounded-[var(--radius-control)] border border-success/40 bg-success/10 px-3.5 py-2.5 text-xs text-success" role="status">
			<CheckCircle2 class="h-4 w-4 shrink-0" aria-hidden="true" />
			<span>Data export requested. You will receive a download link once prepared.</span>
		</div>
	{/if}

	<!-- Danger Zone -->
	<form
		onsubmit={handleDelete}
		class="space-y-4 rounded-[var(--radius-card)] border border-destructive/40 bg-destructive/5 p-5"
		data-slot="privacy-danger-zone"
	>
		<div class="flex items-start gap-2.5">
			<ShieldAlert class="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
			<div class="space-y-1">
				<h3 class="text-sm font-bold text-destructive">Danger Zone — Delete Account &amp; Data</h3>
				<p class="text-xs leading-relaxed text-muted-foreground">
					This action permanently removes your {appName} records and revokes active sessions. It cannot be undone.
				</p>
			</div>
		</div>

		{#if hasBlockers}
			<div class="space-y-1.5 rounded-[var(--radius-control)] border border-warning/50 bg-warning/10 p-3 text-xs text-foreground" role="alert">
				<div class="flex items-center gap-1.5 font-semibold text-warning">
					<AlertTriangle class="h-4 w-4 shrink-0" aria-hidden="true" />
					<span>Action blocked until ownership items are resolved:</span>
				</div>
				<ul class="ml-5 list-disc space-y-1 text-muted-foreground">
					{#each blockers as b (b.id)}
						<li><strong class="text-foreground">{b.title}</strong>{#if b.detail} — {b.detail}{/if}</li>
					{/each}
				</ul>
			</div>
		{/if}

		<div class="grid gap-3 sm:grid-cols-2">
			<label class="space-y-1 text-xs">
				<span class="font-medium text-foreground">Confirm your email</span>
				<input
					bind:value={emailInput}
					type="email"
					autocomplete="off"
					placeholder="Type your account email"
					class="h-9 w-full rounded-[var(--radius-control)] border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
				/>
			</label>
			<label class="space-y-1 text-xs">
				<span class="font-medium text-foreground">
					Type <code class="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">{confirmationPhrase}</code>
				</span>
				<input
					bind:value={phraseInput}
					type="text"
					autocomplete="off"
					placeholder={confirmationPhrase}
					class="h-9 w-full rounded-[var(--radius-control)] border border-input bg-background px-3 font-mono text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
				/>
			</label>
		</div>

		<div class="space-y-2 text-xs text-foreground">
			<label class="flex items-start gap-2 cursor-pointer">
				<input bind:checked={ackIrreversible} type="checkbox" class="mt-0.5 h-4 w-4 accent-destructive" />
				<span>I understand that deleting my data is permanent and cannot be reversed.</span>
			</label>
			<label class="flex items-start gap-2 cursor-pointer">
				<input bind:checked={ackTerminate} type="checkbox" class="mt-0.5 h-4 w-4 accent-destructive" />
				<span>I understand that all active sessions, API tokens, and workspace access will terminate immediately.</span>
			</label>
		</div>

		{#if deleteStatus === 'error' || exportStatus === 'error'}
			<div class="rounded-[var(--radius-control)] border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive" role="alert">
				{errorMsg}
			</div>
		{/if}
		{#if deleteStatus === 'ok'}
			<div class="flex items-center gap-2 rounded-[var(--radius-control)] border border-success/40 bg-success/10 px-3 py-2 text-xs text-success" role="status">
				<CheckCircle2 class="h-4 w-4 shrink-0" aria-hidden="true" />
				<span>Deletion request accepted and queued.</span>
			</div>
		{/if}

		<div class="flex justify-end">
			<button
				type="submit"
				disabled={!canDelete}
				data-slot="privacy-delete-submit"
				class="inline-flex h-9 items-center gap-2 rounded-[var(--radius-control)] bg-destructive px-4 text-xs font-semibold text-destructive-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
			>
				{#if deleting}
					<Loader2 class="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
				{:else}
					<Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
				{/if}
				<span>{deleteLabel}</span>
			</button>
		</div>
	</form>
</div>
