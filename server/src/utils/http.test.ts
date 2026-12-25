import { z } from 'zod';

import { getIdFromUrl, parseRequest } from './http';

describe('getIdFromUrl', () => {
	it('extracts the numeric id from a trailing-slash URL', () => {
		expect(getIdFromUrl('https://pokeapi.co/api/v2/evolution-chain/3/')).toBe(3);
	});
});

describe('parseRequest', () => {
	it('returns parsed data from a schema', () => {
		expect(parseRequest(z.coerce.number().min(1), '2')).toBe(2);
	});

	it('reports all schema validation messages', () => {
		expect(() => parseRequest(z.string().min(1), '')).toThrow(
			'Too small: expected string to have >=1 characters',
		);
	});
});
