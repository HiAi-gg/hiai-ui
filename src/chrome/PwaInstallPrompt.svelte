<!--
  @hiai-gg/hiai-ui/chrome — PwaInstallPrompt
  Install banner absorbed from ExpatFlow.com listening for `beforeinstallprompt`,
  persisting dismissal in localStorage, and supporting `preview` mode for demos.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Download, X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface BeforeInstallPromptEvent extends Event {
		prompt(): Promise<void>;
		userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
	}

	interface Props {
		appName?: string;
		description?: string;
		storageKey?: string;
		preview?: boolean;
		onInstall?: () => void;
		onDismiss?: () => void;
		class?: string;
	}

	let {
		appName = 'HiAi-UI',
		description = 'Install for faster offline launch and full-screen mobile experience.',
		storageKey = 'hiai-pwa-dismissed',
		preview = false,
		onInstall,
		onDismiss,
		class: className = '',
	}: Props = $props();

	let deferredPrompt = $state<BeforeInstallPromptEvent | null>(null);
	let dismissed = $state(false);
	let installed = $state(false);

	const visible = $derived(!dismissed && !installed && (preview || deferredPrompt !== null));

	onMount(() => {
		if (preview || typeof window === 'undefined') return;
		try {
			if (window.localStorage.getItem(storageKey) === '1') {
				dismissed = true;
				return;
			}
		} catch {
			// ignore storage failure
		}
		const handler = (e: Event) => {
			e.preventDefault();
			deferredPrompt = e as BeforeInstallPromptEvent;
		};
		window.addEventListener('beforeinstallprompt', handler);
		return () => window.removeEventListener('beforeinstallprompt', handler);
	});

	async function install() {
		if (deferredPrompt) {
			await deferredPrompt.prompt();
			const res = await deferredPrompt.userChoice;
			if (res.outcome === 'accepted') installed = true;
			deferredPrompt = null;
		}
		onInstall?.();
	}

	function dismiss() {
		dismissed = true;
		if (!preview && typeof window !== 'undefined') {
			try {
				window.localStorage.setItem(storageKey, '1');
			} catch {
				// ignore
			}
		}
		onDismiss?.();
	}
</script>

{#if visible}
	<div
		role="region"
		aria-label={`Install ${appName}`}
		data-slot="pwa-install-prompt"
		class={cn(
			'hiai-surface flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] p-4',
			className,
		)}
	>
		<div class="flex min-w-0 items-center gap-3">
			<span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-primary text-primary-foreground">
				<Download class="h-5 w-5" aria-hidden="true" />
			</span>
			<div class="min-w-0">
				<div class="truncate text-sm font-bold text-foreground">Install {appName}</div>
				<p class="text-xs text-muted-foreground">{description}</p>
			</div>
		</div>
		<div class="flex shrink-0 items-center gap-1.5">
			<button
				type="button"
				onclick={install}
				class="min-h-[36px] rounded-[var(--radius-control)] bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
			>Install</button>
			<button
				type="button"
				onclick={dismiss}
				aria-label="Dismiss install prompt"
				data-slot="pwa-dismiss"
				class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
			>
				<X class="h-4 w-4" aria-hidden="true" />
			</button>
		</div>
	</div>
{/if}
