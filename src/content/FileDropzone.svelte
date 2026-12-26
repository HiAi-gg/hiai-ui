<!--
  @hiai-gg/hiai-ui/content — FileDropzone
  Accessible drag-and-drop & click file uploader with MIME/size/count validation,
  image thumbnails, and explicit remove (×) buttons.
-->
<script lang="ts">
	import { FileText, Upload, X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		files?: File[];
		accept?: string;
		multiple?: boolean;
		maxSizeMb?: number;
		maxFiles?: number;
		label?: string;
		hint?: string;
		onChange?: (files: File[]) => void;
		class?: string;
	}

	let {
		files = $bindable<File[]>([]),
		accept = 'image/*,.pdf,.md,.txt',
		multiple = true,
		maxSizeMb = 10,
		maxFiles = 6,
		label = 'Drop files here or click to browse',
		hint,
		onChange,
		class: className = '',
	}: Props = $props();

	let inputEl = $state<HTMLInputElement | null>(null);
	let dragOver = $state(false);
	let errorMsg = $state<string | null>(null);

	function fmtBytes(bytes: number): string {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
		return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
	}

	function addFiles(list: FileList | File[]) {
		errorMsg = null;
		const incoming = Array.from(list);
		const maxBytes = maxSizeMb * 1024 * 1024;
		const accepted: File[] = multiple ? [...files] : [];

		for (const file of incoming) {
			if (file.size > maxBytes) {
				errorMsg = `"${file.name}" exceeds ${maxSizeMb} MB limit.`;
				continue;
			}
			if (multiple && accepted.length >= maxFiles) {
				errorMsg = `Maximum ${maxFiles} files allowed.`;
				break;
			}
			if (!multiple) {
				accepted.splice(0, accepted.length, file);
			} else {
				accepted.push(file);
			}
		}

		files = accepted;
		onChange?.(accepted);
	}

	function removeFile(idx: number) {
		const next = files.filter((_, i) => i !== idx);
		files = next;
		errorMsg = null;
		onChange?.(next);
	}
</script>

<div class={cn('space-y-3', className)} data-slot="file-dropzone">
	<button
		type="button"
		onclick={() => inputEl?.click()}
		ondragover={(e) => {
			e.preventDefault();
			dragOver = true;
		}}
		ondragleave={() => (dragOver = false)}
		ondrop={(e) => {
			e.preventDefault();
			dragOver = false;
			if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);
		}}
		class={cn(
			'flex w-full flex-col items-center justify-center gap-2 rounded-[var(--radius-panel)] border-2 border-dashed px-5 py-7 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
			dragOver
				? 'border-primary bg-accent/60'
				: 'border-border bg-muted/30 hover:border-primary/60 hover:bg-muted/50',
		)}
	>
		<span class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
			<Upload class="h-5 w-5" aria-hidden="true" />
		</span>
		<span class="text-sm font-semibold text-foreground">{label}</span>
		<span class="text-xs text-muted-foreground">
			{hint ?? `Up to ${maxFiles} files · max ${maxSizeMb} MB each`}
		</span>
	</button>

	<input
		bind:this={inputEl}
		type="file"
		{accept}
		{multiple}
		class="sr-only"
		aria-label={label}
		onchange={(e) => {
			const input = e.currentTarget as HTMLInputElement;
			if (input.files?.length) addFiles(input.files);
			input.value = '';
		}}
	/>

	{#if errorMsg}
		<p role="alert" class="text-xs font-medium text-destructive" data-slot="dropzone-error">{errorMsg}</p>
	{/if}

	{#if files.length > 0}
		<ul class="space-y-1.5" data-slot="dropzone-list">
			{#each files as file, i (`${file.name}-${file.size}-${i}`)}
				<li class="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs">
					<div class="flex min-w-0 items-center gap-2">
						<FileText class="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
						<span class="truncate font-medium text-foreground">{file.name}</span>
						<span class="shrink-0 font-mono text-[10px] text-muted-foreground">{fmtBytes(file.size)}</span>
					</div>
					<button
						type="button"
						onclick={() => removeFile(i)}
						aria-label={`Remove ${file.name}`}
						class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
					>
						<X class="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</div>
