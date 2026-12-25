import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
	listen: vi.fn(),
	connect: vi.fn(),
	disconnect: vi.fn(),
	info: vi.fn(),
}));

vi.mock('./app', () => ({
	app: { listen: mocks.listen },
}));

vi.mock('./config/database', () => ({
	db: {
		connect: mocks.connect,
		disconnect: mocks.disconnect,
	},
}));

vi.mock('./config/env', () => ({
	ENV: {
		PORT: 3000,
		MONGO_URL: 'mongodb://localhost/pokedex',
	},
}));

vi.mock('./utils', () => ({
	logger: { info: mocks.info },
}));

describe('server', () => {
	beforeEach(() => {
		vi.resetModules();
		mocks.listen.mockReset();
		mocks.connect.mockReset();
		mocks.disconnect.mockReset();
		mocks.info.mockReset();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	async function startWithAddress(address: string) {
		let listenCallback: (() => Promise<void>) | undefined;
		const close = vi.fn((callback: () => void) => callback());
		mocks.listen.mockImplementation((_port: number, callback: () => Promise<void>) => {
			listenCallback = callback;
			return {
				address: () => ({ address, port: 3000 }),
				close,
			};
		});
		const processOn = vi.spyOn(process, 'on').mockReturnValue(process);

		await import('./server');
		await listenCallback?.();

		const shutdownCall = processOn.mock.calls.find(([event]) => event === 'SIGTERM');
		const shutdown = shutdownCall?.[1] as (() => Promise<void>) | undefined;
		if (!shutdown) {
			throw new Error('Shutdown handler was not registered');
		}

		return { close, processOn, shutdown };
	}

	it('connects and serves on localhost for an IPv6 wildcard address', async () => {
		const { close, shutdown } = await startWithAddress('::');

		expect(mocks.listen).toHaveBeenCalledWith(3000, expect.any(Function));
		expect(mocks.connect).toHaveBeenCalledWith('mongodb://localhost/pokedex');
		expect(mocks.info).toHaveBeenCalledWith('🚀 Server running on http://localhost:3000');

		await shutdown();

		expect(mocks.disconnect).toHaveBeenCalledOnce();
		expect(close).toHaveBeenCalledOnce();
		expect(mocks.info).toHaveBeenCalledWith('👋 Server closed');
	});

	it('keeps a concrete bind address', async () => {
		const { processOn } = await startWithAddress('127.0.0.1');

		expect(mocks.info).toHaveBeenCalledWith('🚀 Server running on http://127.0.0.1:3000');
		expect(processOn.mock.calls.map(([event]) => event)).toEqual(['SIGINT', 'SIGTERM']);
	});
});
