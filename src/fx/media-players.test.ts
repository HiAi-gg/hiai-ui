import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import VideoShowcase from './VideoShowcase.svelte';
import AudioPlayer from './AudioPlayer.svelte';

afterEach(cleanup);

describe('VideoShowcase & AudioPlayer controls', () => {
	it('VideoShowcase toggles Play/Pause without reverting, stops to 00:00, and cycles speed', async () => {
		const { container } = render(VideoShowcase, { props: { autoplay: false } });
		const root = container.querySelector('[data-slot="video-showcase"]') as HTMLElement;
		const playBtn = container.querySelector('[data-slot="video-play-toggle"]') as HTMLButtonElement;
		const stopBtn = container.querySelector('[data-slot="video-stop"]') as HTMLButtonElement;
		const speedBtn = container.querySelector('[data-slot="video-speed"]') as HTMLButtonElement;
		const timecode = container.querySelector('[data-slot="video-timecode"]') as HTMLElement;

		expect(root.getAttribute('data-playing')).toBe('false');
		expect(playBtn.getAttribute('aria-label')).toBe('Play video');

		await fireEvent.click(playBtn);
		expect(root.getAttribute('data-playing')).toBe('true');
		expect(playBtn.getAttribute('aria-label')).toBe('Pause video');

		// Pause must stay paused!
		await fireEvent.click(playBtn);
		expect(root.getAttribute('data-playing')).toBe('false');
		expect(playBtn.getAttribute('aria-label')).toBe('Play video');

		// Speed cycles 1 -> 1.25 -> 1.5 -> 2 -> 0.5
		expect(speedBtn.textContent?.trim()).toBe('1×');
		await fireEvent.click(speedBtn);
		expect(speedBtn.textContent?.trim()).toBe('1.25×');
		await fireEvent.click(speedBtn);
		expect(speedBtn.textContent?.trim()).toBe('1.5×');
		await fireEvent.click(speedBtn);
		expect(speedBtn.textContent?.trim()).toBe('2×');
		await fireEvent.click(speedBtn);
		expect(speedBtn.textContent?.trim()).toBe('0.5×');

		// Stop resets timecode to 00:00
		await fireEvent.click(stopBtn);
		expect(root.getAttribute('data-playing')).toBe('false');
		expect(timecode.textContent).toContain('00:00');
	});

	it('AudioPlayer toggles Play/Pause, Stop, Speed, and Mute cleanly', async () => {
		const { container } = render(AudioPlayer, { props: { title: 'Test Track', durationSeconds: 20 } });
		const root = container.querySelector('[data-slot="audio-player"]') as HTMLElement;
		const playBtn = container.querySelector('[data-slot="audio-play-toggle"]') as HTMLButtonElement;
		const stopBtn = container.querySelector('[data-slot="audio-stop"]') as HTMLButtonElement;
		const speedBtn = container.querySelector('[data-slot="audio-speed"]') as HTMLButtonElement;
		const muteBtn = container.querySelector('[data-slot="audio-mute"]') as HTMLButtonElement;

		expect(root.getAttribute('data-playing')).toBe('false');
		await fireEvent.click(playBtn);
		expect(root.getAttribute('data-playing')).toBe('true');

		await fireEvent.click(speedBtn);
		expect(speedBtn.textContent?.trim()).toBe('1.25×');

		await fireEvent.click(muteBtn);
		expect(muteBtn.getAttribute('aria-label')).toBe('Unmute audio');

		await fireEvent.click(stopBtn);
		expect(root.getAttribute('data-playing')).toBe('false');
		expect(container.querySelector('[data-slot="audio-timecode"]')?.textContent).toContain('00:00');
	});
});
