import { afterEach, describe, expect, it, vi } from 'vitest';

const { mockInit, mockRender, mockCreateRoot } = vi.hoisted(() => ({
	mockInit: vi.fn(),
	mockRender: vi.fn(),
	mockCreateRoot: vi.fn(() => ({ render: mockRender })),
}));

vi.mock('@sentry/react', () => ({
	init: mockInit,
	browserTracingIntegration: () => ({ name: 'browser-tracing' }),
}));

vi.mock('react-dom/client', () => ({
	default: { createRoot: mockCreateRoot },
}));

vi.mock('./config', () => ({
	ENV: { VITE_SENTRY_DSN: 'https://example.invalid/sentry' },
}));

vi.mock('./Router', () => ({
	Router: () => 'router',
}));

describe('main', () => {
	afterEach(() => {
		document.body.innerHTML = '';
		vi.resetModules();
	});

	it('configures monitoring and mounts the application', async () => {
		document.body.innerHTML = '<div id="root"></div>';

		await import('./main');

		expect(mockInit).toHaveBeenCalledWith({
			dsn: 'https://example.invalid/sentry',
			integrations: [{ name: 'browser-tracing' }],
			tracesSampleRate: 1,
		});
		expect(mockCreateRoot).toHaveBeenCalledWith(document.querySelector('#root'));
		expect(mockRender).toHaveBeenCalledOnce();
	});
});
