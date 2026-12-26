<!--
  @hiai-gg/hiai-ui/chrome — ReadingProgress
  Thin top reading progress bar (reduced-motion safe).
-->
<script lang="ts">
	interface Props {
		scrollTarget?: HTMLElement | null;
		class?: string;
	}

	let { scrollTarget = null, class: className = '' }: Props = $props();
	let progress = $state(0);

	$effect(() => {
		if (typeof window === 'undefined') return;
		const onScroll = () => {
			if (scrollTarget) {
				const max = Math.max(1, scrollTarget.scrollHeight - scrollTarget.clientHeight);
				progress = Math.min(100, Math.max(0, (scrollTarget.scrollTop / max) * 100));
			} else {
				const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
				progress = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
			}
		};
		const el = scrollTarget ?? window;
		el.addEventListener('scroll', onScroll, { passive: true });
		onScroll();
		return () => el.removeEventListener('scroll', onScroll);
	});
</script>

<div
	role="progressbar"
	aria-label="Reading progress"
	aria-valuenow={Math.round(progress)}
	aria-valuemin={0}
	aria-valuemax={100}
	data-slot="reading-progress"
	class="fixed inset-x-0 top-0 z-[calc(var(--z-header)+1)] h-0.5 bg-transparent pointer-events-none {className}"
>
	<div class="h-full bg-primary transition-[width] duration-100" style="width: {progress}%;"></div>
</div>
