import supertest from 'supertest';

import { app } from './app';

const request = supertest(app);

describe('CORS', () => {
	it.each(['http://localhost:5173', 'https://project-pokedex.vercel.app'])(
		'allows browser requests from %s',
		async origin => {
			const response = await request
				.options('/')
				.set('Origin', origin)
				.set('Access-Control-Request-Method', 'GET');

			expect(response.statusCode).toBe(204);
			expect(response.headers['access-control-allow-origin']).toBe(origin);
		},
	);

	it('does not allow browser requests from unknown origins', async () => {
		const response = await request
			.options('/')
			.set('Origin', 'https://malicious.example')
			.set('Access-Control-Request-Method', 'GET');

		expect(response.statusCode).not.toBe(204);
		expect(response.headers['access-control-allow-origin']).toBeUndefined();
	});
});

describe('routes', () => {
	it('returns the service greeting', async () => {
		const response = await request.get('/');

		expect(response.statusCode).toBe(200);
		expect(response.text).toBe('Hello World!');
	});
});
