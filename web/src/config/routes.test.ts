import { describe, expect, it } from 'vitest';

import { routes } from './routes';

describe('routes', () => {
	it('builds every application route', () => {
		expect(routes.home()).toBe('/');
		expect(routes.search()).toBe('/search');
		expect(routes.pokemonList()).toBe('/:generationName');
		expect(routes.pokemonList('generation-i')).toBe('/generation-i');
		expect(routes.pokemonDetails()).toBe('/pokemon/:pokemonId');
		expect(routes.pokemonDetails(25)).toBe('/pokemon/25');
	});
});
