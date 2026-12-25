describe('ENV', () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.resetModules();
	});

	it('parses runtime configuration from the environment', async () => {
		vi.stubEnv('PORT', '3000');
		vi.stubEnv('MONGO_URL', 'mongodb://localhost/pokedex');

		const { ENV } = await import('./env');

		expect(ENV).toEqual({
			PORT: 3000,
			MONGO_URL: 'mongodb://localhost/pokedex',
		});
	});
});
