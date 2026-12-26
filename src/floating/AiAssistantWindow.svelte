<!--
  @hiai-gg/hiai-ui/floating — AiAssistantWindow
  Rich AI assistant window with XSS-safe structured responses (headings, lists, blockquotes,
  fenced code blocks with Copy, collapsible reasoning/thinking, source citations, follow-up
  suggestions, thumbs up/down feedback, regenerate) in 3 live presentation modes:
    - `popover`: anchored popup expanding above FloatingContacts
    - `modal`: fully floating centered dialog
    - `fullscreen`: full-screen AI workspace with sidebar prompts
-->
<script lang="ts">
	import {
		X,
		Send,
		Bot,
		Sparkles,
		Copy,
		Check,
		ThumbsUp,
		ThumbsDown,
		RotateCcw,
		RefreshCw,
		PanelBottomOpen,
		Square,
		Maximize2,
		ChevronDown,
		ChevronRight,
		ExternalLink,
		Loader2,
		Trash2,
		ShieldAlert,
	} from 'lucide-svelte';
	import { portal } from '../lib/portal.js';
	import { cn } from '../lib/utils.js';
	import { parseMarkdownBlocks, renderSafeInlineMarkdown } from './ai-markdown.js';
	import type { AiAssistantReply, AiMessage, WindowPresentationMode } from './types.js';

	interface Props {
		open?: boolean;
		mode?: WindowPresentationMode;
		position?: 'bottom-left' | 'bottom-right';
		botName?: string;
		botSubtitle?: string;
		greeting?: string;
		starterPrompts?: ReadonlyArray<string>;
		messages?: AiMessage[];
		onSend?: (history: ReadonlyArray<AiMessage>, userText: string) => Promise<AiAssistantReply>;
		onClearData?: (scope: 'messages' | 'all') => Promise<void> | void;
		dataRetentionNote?: string;
		apiEndpoint?: string;
		placeholder?: string;
		class?: string;
	}

	const DEFAULT_PROMPTS = [
		'How do 4-axis themes work?',
		'Show DocsMint editor snippet',
		'Which emoji packs are bundled?',
		'How does cookie consent sync with Legal?',
	] as const;

	let {
		open = $bindable(false),
		mode = $bindable<WindowPresentationMode>('popover'),
		position = 'bottom-left',
		botName = 'HiAi Assistant',
		botSubtitle = 'Design System & SDK Helper',
		greeting = 'Hi! Ask me about **HiAi-UI** themes, the **DocsMint** editor, emoji packs, or **hiai-sdk** contracts.',
		starterPrompts = DEFAULT_PROMPTS,
		messages = $bindable<AiMessage[]>([]),
		onSend,
		onClearData,
		dataRetentionNote = 'Messages stay in your current session unless you choose to clear or delete saved history.',
		apiEndpoint = '/api/chat',
		placeholder = 'Ask anything about HiAi-UI or HiAi SDK…',
		class: className = '',
	}: Props = $props();

	let input = $state('');
	let loading = $state(false);
	let copiedKey = $state<string | null>(null);
	let expandedThinking = $state<Record<string, boolean>>({});
	let clearOpen = $state(false);
	let clearScope = $state<'messages' | 'all'>('messages');
	let clearConfirm = $state(false);
	let clearing = $state(false);
	let clearNotice = $state('');
	let panelEl = $state<HTMLDivElement | null>(null);
	let scrollEl = $state<HTMLDivElement | null>(null);

	function nowTime(): string {
		return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
	}

	function makeId(): string {
		return `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
	}

	$effect(() => {
		if (open && messages.length === 0) {
			messages = [
				{
					id: makeId(),
					role: 'assistant',
					content: greeting,
					time: nowTime(),
					suggestions: starterPrompts.slice(0, 3),
					status: 'done',
				},
			];
		}
	});

	$effect(() => {
		if (!open || !scrollEl) return;
		void messages.length;
		void loading;
		queueMicrotask(() => {
			if (!scrollEl) return;
			if (typeof scrollEl.scrollTo === 'function') {
				scrollEl.scrollTo({ top: scrollEl.scrollHeight, behavior: 'smooth' });
			} else {
				scrollEl.scrollTop = scrollEl.scrollHeight;
			}
		});
	});

	$effect(() => {
		if (!open || typeof window === 'undefined') return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				open = false;
			}
		};
		const onPointerDown = (e: PointerEvent) => {
			if (mode !== 'popover') return;
			const target = e.target;
			if (!(target instanceof Node)) return;
			if (panelEl?.contains(target)) return;
			if ((target as Element).closest?.('[data-slot="floating-contacts"]')) return;
			open = false;
		};
		window.addEventListener('keydown', onKey);
		document.addEventListener('pointerdown', onPointerDown, true);
		return () => {
			window.removeEventListener('keydown', onKey);
			document.removeEventListener('pointerdown', onPointerDown, true);
		};
	});

	function resetChat() {
		messages = [
			{
				id: makeId(),
				role: 'assistant',
				content: greeting,
				time: nowTime(),
				suggestions: starterPrompts.slice(0, 3),
				status: 'done',
			},
		];
		input = '';
		loading = false;
		expandedThinking = {};
	}

	async function executeClearData() {
		if (!clearConfirm || clearing) return;
		clearing = true;
		clearNotice = '';
		try {
			await onClearData?.(clearScope);
			resetChat();
			clearOpen = false;
			clearConfirm = false;
			clearNotice = clearScope === 'all' ? 'All assistant history & preferences deleted.' : 'Conversation messages cleared.';
		} finally {
			clearing = false;
		}
	}

	async function copyText(key: string, text: string) {
		try {
			await navigator.clipboard.writeText(text);
			copiedKey = key;
			setTimeout(() => {
				if (copiedKey === key) copiedKey = null;
			}, 1500);
		} catch {
			// clipboard unavailable
		}
	}

	function setFeedback(id: string, value: 'up' | 'down') {
		messages = messages.map((m) =>
			m.id === id ? { ...m, feedback: m.feedback === value ? null : value } : m,
		);
	}

	function toggleThinking(id: string) {
		expandedThinking = { ...expandedThinking, [id]: !expandedThinking[id] };
	}

	async function resolveReply(history: ReadonlyArray<AiMessage>, userText: string): Promise<AiAssistantReply> {
		if (onSend) return onSend(history, userText);
		const res = await fetch(apiEndpoint, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				messages: history.map((m) => ({ role: m.role, content: m.content })),
			}),
		});
		if (!res.ok) throw new Error(`API ${res.status}`);
		const data = (await res.json()) as { reply?: string };
		return data.reply ?? 'No reply returned from server.';
	}

	async function sendText(raw: string) {
		const text = raw.trim();
		if (!text || loading) return;
		const userMsg: AiMessage = {
			id: makeId(),
			role: 'user',
			content: text,
			time: nowTime(),
			status: 'done',
		};
		const nextHistory = [...messages, userMsg];
		messages = nextHistory;
		input = '';
		loading = true;
		try {
			const reply = await resolveReply(nextHistory, text);
			const obj = typeof reply === 'string' ? { content: reply } : reply;
			messages = [
				...messages,
				{
					id: makeId(),
					role: 'assistant',
					content: obj.content,
					thinking: obj.thinking,
					citations: obj.citations,
					suggestions: obj.suggestions,
					time: nowTime(),
					status: 'done',
				},
			];
		} catch (err) {
			messages = [
				...messages,
				{
					id: makeId(),
					role: 'assistant',
					content: `Could not reach the assistant (${err instanceof Error ? err.message : 'network error'}). Please try again.`,
					time: nowTime(),
					status: 'error',
				},
			];
		} finally {
			loading = false;
		}
	}

	async function regenerateLast() {
		if (loading) return;
		const lastUserIdx = [...messages].reverse().findIndex((m) => m.role === 'user');
		if (lastUserIdx < 0) return;
		const idx = messages.length - 1 - lastUserIdx;
		const userText = messages[idx].content;
		const trimmedHistory = messages.slice(0, idx + 1);
		messages = trimmedHistory;
		loading = true;
		try {
			const reply = await resolveReply(trimmedHistory, userText);
			const obj = typeof reply === 'string' ? { content: reply } : reply;
			messages = [
				...messages,
				{
					id: makeId(),
					role: 'assistant',
					content: obj.content,
					thinking: obj.thinking,
					citations: obj.citations,
					suggestions: obj.suggestions,
					time: nowTime(),
					status: 'done',
				},
			];
		} finally {
			loading = false;
		}
	}
</script>

{#snippet modeSwitcher()}
	<div class="inline-flex items-center gap-0.5 rounded-[var(--radius-control)] border border-border bg-muted/60 p-0.5" role="group" aria-label="Assistant window mode">
		{#each [
			{ id: 'popover', label: 'Popup from contacts', Icon: PanelBottomOpen },
			{ id: 'modal', label: 'Floating modal', Icon: Square },
			{ id: 'fullscreen', label: 'Full screen', Icon: Maximize2 },
		] as opt (opt.id)}
			{@const ModeIcon = opt.Icon}
			<button
				type="button"
				title={opt.label}
				aria-label={opt.label}
				aria-pressed={mode === opt.id}
				onclick={() => (mode = opt.id as WindowPresentationMode)}
				class={cn(
					'inline-flex h-6 w-6 items-center justify-center rounded-[calc(var(--radius-control)-2px)] transition-colors',
					mode === opt.id
						? 'bg-primary text-primary-foreground'
						: 'text-muted-foreground hover:text-foreground',
				)}
			>
				<ModeIcon class="h-3.5 w-3.5" aria-hidden="true" />
			</button>
		{/each}
	</div>
{/snippet}

{#snippet messageList()}
	<div bind:this={scrollEl} class="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
		<div class={cn('mx-auto flex flex-col gap-4', mode === 'fullscreen' && 'max-w-3xl')}>
			{#each messages as msg, i (msg.id)}
				{@const isLastAssistant = msg.role === 'assistant' && i === messages.length - 1}
				{#if msg.role === 'user'}
					<div class="flex flex-col items-end">
						<div class="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-3.5 py-2.5 text-sm text-primary-foreground shadow-sm">
							{msg.content}
						</div>
						<span class="mt-1 px-1 text-[10px] text-muted-foreground">{msg.time}</span>
					</div>
				{:else}
					<div class="flex items-start gap-2.5" data-slot="ai-message">
						<div class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
							<Bot class="h-4 w-4" aria-hidden="true" />
						</div>
						<div class="min-w-0 flex-1 space-y-2">
							{#if msg.thinking}
								<button
									type="button"
									aria-expanded={Boolean(expandedThinking[msg.id])}
									onclick={() => toggleThinking(msg.id)}
									class="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground hover:text-foreground"
								>
									{#if expandedThinking[msg.id]}
										<ChevronDown class="h-3 w-3" aria-hidden="true" />
									{:else}
										<ChevronRight class="h-3 w-3" aria-hidden="true" />
									{/if}
									<Sparkles class="h-3 w-3 text-primary" aria-hidden="true" />
									<span>Reasoning</span>
								</button>
								{#if expandedThinking[msg.id]}
									<div class="rounded-[var(--radius-control)] border border-border bg-muted/40 px-3 py-2 text-xs italic leading-relaxed text-muted-foreground">
										{msg.thinking}
									</div>
								{/if}
							{/if}

							<div
								class={cn(
									'space-y-2 rounded-2xl rounded-tl-sm border px-3.5 py-3 text-sm leading-relaxed',
									msg.status === 'error'
										? 'border-destructive/40 bg-destructive/10 text-destructive'
										: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground',
								)}
							>
								{#each parseMarkdownBlocks(msg.content) as block, bi (bi)}
									{#if block.type === 'code'}
										{@const codeKey = `${msg.id}-c${bi}`}
										<div class="overflow-hidden rounded-[var(--radius-control)] border border-border bg-muted/70">
											<div class="flex items-center justify-between border-b border-border bg-muted px-3 py-1.5 text-[11px] text-muted-foreground">
												<span class="font-mono uppercase">{block.lang}</span>
												<button
													type="button"
													onclick={() => copyText(codeKey, block.code)}
													class="inline-flex items-center gap-1 font-medium hover:text-foreground"
												>
													{#if copiedKey === codeKey}
														<Check class="h-3 w-3 text-success" aria-hidden="true" />
														<span>Copied</span>
													{:else}
														<Copy class="h-3 w-3" aria-hidden="true" />
														<span>Copy</span>
													{/if}
												</button>
											</div>
											<pre class="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-foreground"><code>{block.code}</code></pre>
										</div>
									{:else if block.type === 'heading'}
										<div class={block.level === 2 ? 'text-sm font-bold text-foreground' : 'text-xs font-bold uppercase tracking-wide text-muted-foreground'}>
											{@html renderSafeInlineMarkdown(block.text)}
										</div>
									{:else if block.type === 'quote'}
										<blockquote class="border-l-2 border-primary pl-3 text-xs italic text-muted-foreground">
											{@html renderSafeInlineMarkdown(block.text)}
										</blockquote>
									{:else if block.type === 'ul'}
										<ul class="ml-4 list-disc space-y-1 text-sm">
											{#each block.items as li, liIdx (liIdx)}
												<li>{@html renderSafeInlineMarkdown(li)}</li>
											{/each}
										</ul>
									{:else if block.type === 'ol'}
										<ol class="ml-4 list-decimal space-y-1 text-sm">
											{#each block.items as li, liIdx (liIdx)}
												<li>{@html renderSafeInlineMarkdown(li)}</li>
											{/each}
										</ol>
									{:else}
										<p>{@html renderSafeInlineMarkdown(block.text)}</p>
									{/if}
								{/each}
							</div>

							{#if msg.citations?.length}
								<div class="flex flex-wrap gap-1.5">
									{#each msg.citations as cit (cit.label)}
										{#if cit.href}
											<a
												href={cit.href}
												target="_blank"
												rel="noopener noreferrer"
												class="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground hover:border-primary hover:text-foreground"
											>
												<span>{cit.label}</span>
												<ExternalLink class="h-2.5 w-2.5" aria-hidden="true" />
											</a>
										{:else}
											<span class="inline-flex items-center rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] text-muted-foreground">
												{cit.label}
											</span>
										{/if}
									{/each}
								</div>
							{/if}

							<!-- Action bar -->
							<div class="flex items-center gap-1 text-muted-foreground">
								<button
									type="button"
									aria-label="Copy response"
									title="Copy"
									onclick={() => copyText(msg.id, msg.content)}
									class="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-muted hover:text-foreground"
								>
									{#if copiedKey === msg.id}
										<Check class="h-3.5 w-3.5 text-success" aria-hidden="true" />
									{:else}
										<Copy class="h-3.5 w-3.5" aria-hidden="true" />
									{/if}
								</button>
								<button
									type="button"
									aria-label="Helpful"
									aria-pressed={msg.feedback === 'up'}
									onclick={() => setFeedback(msg.id, 'up')}
									class={cn('inline-flex h-6 w-6 items-center justify-center rounded hover:bg-muted', msg.feedback === 'up' && 'text-success')}
								>
									<ThumbsUp class="h-3.5 w-3.5" aria-hidden="true" />
								</button>
								<button
									type="button"
									aria-label="Not helpful"
									aria-pressed={msg.feedback === 'down'}
									onclick={() => setFeedback(msg.id, 'down')}
									class={cn('inline-flex h-6 w-6 items-center justify-center rounded hover:bg-muted', msg.feedback === 'down' && 'text-destructive')}
								>
									<ThumbsDown class="h-3.5 w-3.5" aria-hidden="true" />
								</button>
								{#if isLastAssistant && i > 0}
									<button
										type="button"
										aria-label="Regenerate response"
										title="Regenerate"
										onclick={regenerateLast}
										class="inline-flex h-6 items-center gap-1 rounded px-1.5 text-[11px] hover:bg-muted hover:text-foreground"
									>
										<RefreshCw class="h-3 w-3" aria-hidden="true" />
										<span class="hidden sm:inline">Retry</span>
									</button>
								{/if}
								<span class="ml-auto text-[10px]">{msg.time}</span>
							</div>

							{#if isLastAssistant && msg.suggestions?.length && !loading}
								<div class="flex flex-wrap gap-1.5 pt-1">
									{#each msg.suggestions as s (s)}
										<button
											type="button"
											onclick={() => void sendText(s)}
											class="rounded-full border border-primary/30 bg-accent/60 px-2.5 py-1 text-left text-[11px] font-medium text-accent-foreground transition-colors hover:border-primary hover:bg-accent"
										>{s}</button>
									{/each}
								</div>
							{/if}
						</div>
					</div>
				{/if}
			{/each}

			{#if loading}
				<div class="flex items-center gap-2.5" data-slot="ai-typing">
					<div class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
						<Loader2 class="h-4 w-4 animate-spin" aria-hidden="true" />
					</div>
					<div class="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
						<span class="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]"></span>
						<span class="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]"></span>
						<span class="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-primary"></span>
						<span class="ml-1">Thinking…</span>
					</div>
				</div>
			{/if}
		</div>
	</div>
{/snippet}

{#snippet clearDataPanel()}
	{#if clearOpen}
		<div class="shrink-0 border-b border-destructive/35 bg-destructive/5 px-4 py-3 text-xs" data-slot="ai-clear-data-panel">
			<div class="flex items-start justify-between gap-2">
				<div class="flex items-center gap-1.5 font-bold text-destructive">
					<ShieldAlert class="h-4 w-4 shrink-0" aria-hidden="true" />
					<span>Clear &amp; Delete Assistant Data</span>
				</div>
				<button type="button" onclick={() => { clearOpen = false; clearConfirm = false; }} aria-label="Cancel data deletion" class="text-muted-foreground hover:text-foreground">
					<X class="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
			<p class="mt-1 text-[11px] text-muted-foreground">{dataRetentionNote}</p>
			<div class="mt-2.5 space-y-1.5">
				<label class="flex items-center gap-2 cursor-pointer">
					<input type="radio" name="ai-clear-scope" value="messages" bind:group={clearScope} class="accent-destructive" />
					<span>Clear current chat messages only</span>
				</label>
				<label class="flex items-center gap-2 cursor-pointer">
					<input type="radio" name="ai-clear-scope" value="all" bind:group={clearScope} class="accent-destructive" />
					<span>Delete saved assistant history &amp; local preferences</span>
				</label>
			</div>
			<label class="mt-2.5 flex items-start gap-2 text-[11px] cursor-pointer">
				<input type="checkbox" bind:checked={clearConfirm} class="mt-0.5 accent-destructive" />
				<span>I understand this action cannot be undone.</span>
			</label>
			<div class="mt-2.5 flex items-center justify-end gap-2">
				<button type="button" onclick={() => { clearOpen = false; clearConfirm = false; }} class="rounded-[var(--radius-control)] border border-border bg-card px-2.5 py-1 text-[11px] font-medium hover:bg-muted">
					Cancel
				</button>
				<button
					type="button"
					disabled={!clearConfirm || clearing}
					onclick={() => void executeClearData()}
					data-slot="ai-clear-data-confirm"
					class="inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-destructive px-2.5 py-1 text-[11px] font-semibold text-destructive-foreground disabled:opacity-45"
				>
					<Trash2 class="h-3 w-3" aria-hidden="true" />
					<span>{clearScope === 'all' ? 'Delete all data' : 'Clear chat'}</span>
				</button>
			</div>
		</div>
	{:else if clearNotice}
		<div class="shrink-0 flex items-center justify-between border-b border-success/30 bg-success/10 px-4 py-1.5 text-[11px] text-success" role="status">
			<span>{clearNotice}</span>
			<button type="button" onclick={() => (clearNotice = '')} aria-label="Dismiss notice">
				<X class="h-3 w-3" aria-hidden="true" />
			</button>
		</div>
	{/if}
{/snippet}

{#snippet composer()}
	<form
		onsubmit={(e) => {
			e.preventDefault();
			void sendText(input);
		}}
		class="shrink-0 border-t border-[var(--surface-border)] bg-[var(--surface-bg)] p-3 sm:p-4"
	>
		<div class={cn('mx-auto flex items-center gap-2', mode === 'fullscreen' && 'max-w-3xl')}>
			<input
				bind:value={input}
				type="text"
				{placeholder}
				disabled={loading}
				autocomplete="off"
				class="h-10 flex-1 rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-background/70 px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
			/>
			<button
				type="submit"
				disabled={loading || !input.trim()}
				aria-label="Send message"
				class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
			>
				<Send class="h-4 w-4" aria-hidden="true" />
			</button>
		</div>
	</form>
{/snippet}

{#if open}
	{#if mode === 'popover'}
		<div
			bind:this={panelEl}
			use:portal
			role="dialog"
			aria-label={botName}
			data-slot="ai-assistant-window"
			data-mode="popover"
			class={cn(
				'hiai-popover-surface fixed flex h-[min(580px,calc(100dvh-7.5rem))] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[var(--radius-panel)] text-popover-foreground',
				position === 'bottom-right' ? 'right-4' : 'left-4',
				className,
			)}
			style="z-index: var(--z-popover, 80); bottom: calc(5rem + var(--bottom-nav-offset, 0px) + var(--compare-tray-offset, 0px) + var(--cookie-banner-offset, 0px) + env(safe-area-inset-bottom));"
		>
			<div class="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--surface-border)] bg-[var(--surface-bg)] px-4 py-3">
				<div class="flex min-w-0 items-center gap-2.5">
					<div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
						<Sparkles class="h-4 w-4" aria-hidden="true" />
					</div>
					<div class="min-w-0">
						<div class="truncate text-sm font-bold text-foreground">{botName}</div>
						<div class="flex items-center gap-1 text-[10px] font-medium text-success">
							<span class="h-1.5 w-1.5 rounded-full bg-success"></span>
							<span>Online</span>
						</div>
					</div>
				</div>
				<div class="flex shrink-0 items-center gap-1">
					{@render modeSwitcher()}
					<button
						type="button"
						onclick={() => (clearOpen = !clearOpen)}
						aria-label="Clear or delete assistant data"
						title="Clear or delete data"
						data-slot="ai-clear-data-trigger"
						class="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
					>
						<Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
					</button>
					<button
						type="button"
						onclick={resetChat}
						aria-label="Reset conversation"
						title="Reset conversation"
						class="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-muted hover:text-foreground"
					>
						<RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
					</button>
					<button
						type="button"
						onclick={() => (open = false)}
						aria-label="Close assistant"
						class="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-muted hover:text-foreground"
					>
						<X class="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
			</div>
			{@render clearDataPanel()}
			{@render messageList()}
			{@render composer()}
		</div>
	{:else if mode === 'modal'}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<div
			use:portal
			class="fixed inset-0 flex items-center justify-center p-4"
			style="z-index: var(--z-modal, 90);"
			onclick={(e) => { if (panelEl && !panelEl.contains(e.target as Node)) open = false; }}
		>
			<div class="fixed inset-0 bg-black/55 backdrop-blur-xs" aria-hidden="true"></div>
			<div
				bind:this={panelEl}
				role="dialog"
				aria-modal="true"
				aria-label={botName}
				data-slot="ai-assistant-window"
				data-mode="modal"
				class={cn(
					'hiai-popover-surface relative z-10 flex h-[min(84dvh,760px)] w-full max-w-3xl flex-col overflow-hidden rounded-[var(--radius-panel)] text-popover-foreground',
					className,
				)}
			>
				<div class="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--surface-border)] bg-[var(--surface-bg)] px-5 py-3.5">
					<div class="flex items-center gap-2.5">
						<div class="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
							<Sparkles class="h-4.5 w-4.5" aria-hidden="true" />
						</div>
						<div>
							<div class="text-sm font-bold text-foreground">{botName}</div>
							<div class="text-xs text-muted-foreground">{botSubtitle}</div>
						</div>
					</div>
					<div class="flex items-center gap-2">
						{@render modeSwitcher()}
						<button
							type="button"
							onclick={() => (clearOpen = !clearOpen)}
							aria-label="Clear or delete assistant data"
							title="Clear or delete data"
							class="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border border-border bg-card text-muted-foreground hover:border-destructive hover:text-destructive"
						>
							<Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onclick={resetChat}
							aria-label="Reset conversation"
							class="inline-flex h-8 items-center gap-1 rounded-[var(--radius-control)] border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-muted"
						>
							<RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
							<span class="hidden sm:inline">New</span>
						</button>
						<button
							type="button"
							onclick={() => (open = false)}
							aria-label="Close assistant"
							class="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-muted hover:text-foreground"
						>
							<X class="h-4 w-4" aria-hidden="true" />
						</button>
					</div>
				</div>
				{@render clearDataPanel()}
				{@render messageList()}
				{@render composer()}
			</div>
		</div>
	{:else}
		<div
			bind:this={panelEl}
			use:portal
			role="dialog"
			aria-modal="true"
			aria-label={botName}
			data-slot="ai-assistant-window"
			data-mode="fullscreen"
			class={cn('fixed inset-0 flex h-dvh w-screen flex-col overflow-hidden bg-background text-foreground', className)}
			style="z-index: var(--z-modal, 90);"
		>
			<header class="hiai-bar-surface flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6">
				<div class="flex items-center gap-2.5">
					<div class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-primary text-primary-foreground">
						<Sparkles class="h-4 w-4" aria-hidden="true" />
					</div>
					<div>
						<div class="text-sm font-bold leading-tight text-foreground">{botName}</div>
						<div class="hidden text-[11px] text-muted-foreground sm:block">{botSubtitle}</div>
					</div>
				</div>
				<div class="flex items-center gap-2">
					{@render modeSwitcher()}
					<button
						type="button"
						onclick={resetChat}
						class="inline-flex h-8 items-center gap-1 rounded-[var(--radius-control)] border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-muted"
					>
						<RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
						<span class="hidden sm:inline">New chat</span>
					</button>
					<button
						type="button"
						onclick={() => (open = false)}
						aria-label="Close assistant"
						class="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-muted hover:text-foreground"
					>
						<X class="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
			</header>

			<div class="grid min-h-0 flex-1 lg:grid-cols-[260px_1fr]">
				<aside class="hidden flex-col gap-4 border-r border-border bg-muted/30 p-4 lg:flex">
					<div class="space-y-1">
						<div class="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Starter prompts</div>
						<p class="text-xs text-muted-foreground">Click any prompt to test rich markdown, code blocks, reasoning, and citations.</p>
					</div>
					<div class="flex flex-col gap-1.5">
						{#each starterPrompts as sp (sp)}
							<button
								type="button"
								onclick={() => void sendText(sp)}
								class="rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-accent"
							>{sp}</button>
						{/each}
					</div>
					<div class="mt-auto rounded-[var(--radius-control)] border border-border bg-card p-3 text-[11px] text-muted-foreground">
						<div class="font-semibold text-foreground">Safe Rendering</div>
						All assistant replies are HTML-escaped prior to block parsing. Copy buttons work on both code blocks and full answers.
					</div>
				</aside>

				<div class="flex min-h-0 flex-1 flex-col">
					{@render clearDataPanel()}
					{@render messageList()}
					{@render composer()}
				</div>
			</div>
		</div>
	{/if}
{/if}
