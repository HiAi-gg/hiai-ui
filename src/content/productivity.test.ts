import { render, fireEvent } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import FileDropzone from './FileDropzone.svelte';
import CalendarGrid from './CalendarGrid.svelte';
import CodeBlock from './CodeBlock.svelte';
import PwaInstallPrompt from '../chrome/PwaInstallPrompt.svelte';

describe('productivity & chrome components', () => {
	it('FileDropzone rejects oversized files and shows error', async () => {
		const { container } = render(FileDropzone, { maxSizeMb: 1 });
		const input = container.querySelector('input[type="file"]') as HTMLInputElement;
		const big = new File([new Uint8Array(2 * 1024 * 1024)], 'big.bin', { type: 'application/octet-stream' });
		Object.defineProperty(input, 'files', { value: [big], configurable: true });
		await fireEvent.change(input);
		expect(container.querySelector('[data-slot="dropzone-error"]')?.textContent).toContain('exceeds');
	});

	it('CalendarGrid navigates months and fires onSelectEvent', async () => {
		const onSelectEvent = vi.fn();
		const { container, getByText } = render(CalendarGrid, {
			props: {
				year: 2026,
				month: 11, // December
				events: [{ id: 'e1', date: '2026-12-15', title: 'Launch Day', time: '14:00' }],
				onSelectEvent,
			},
		});
		expect(container.querySelector('[data-slot="calendar-heading"]')?.textContent).toContain('December 2026');
		await fireEvent.click(getByText('Launch Day'));
		expect(onSelectEvent).toHaveBeenCalledWith(expect.objectContaining({ id: 'e1' }));

		await fireEvent.click(container.querySelector('[data-slot="calendar-next"]') as HTMLButtonElement);
		expect(container.querySelector('[data-slot="calendar-heading"]')?.textContent).toContain('January 2027');
	});

	it('CodeBlock renders filename, language, and line numbers', () => {
		const { container } = render(CodeBlock, {
			filename: 'demo.ts',
			language: 'ts',
			code: 'const x = 1;\nconst y = 2;',
			showLineNumbers: true,
		});
		expect(container.textContent).toContain('demo.ts');
		expect(container.textContent).toContain('const x = 1;');
		expect(container.textContent).toContain('2');
	});

	it('PwaInstallPrompt shows in preview mode and dismisses cleanly', async () => {
		const onDismiss = vi.fn();
		const { container } = render(PwaInstallPrompt, { preview: true, appName: 'HiAi-UI', onDismiss });
		expect(container.querySelector('[data-slot="pwa-install-prompt"]')).toBeTruthy();
		await fireEvent.click(container.querySelector('[data-slot="pwa-dismiss"]') as HTMLButtonElement);
		expect(onDismiss).toHaveBeenCalledTimes(1);
		expect(container.querySelector('[data-slot="pwa-install-prompt"]')).toBeNull();
	});
});
