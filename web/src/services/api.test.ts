import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockGet } = vi.hoisted(() => ({
	mockGet: vi.fn(),
}));

vi.mock('axios', async importOriginal => {
	const actual = await importOriginal<typeof import('axios')>();
	return {
		...actual,
		default: {
			...actual.default,
			create: () => ({ get: mockGet }),
		},
	};
});

import { pokemonDetailsLoader } from '../pages/PokemonDetails';
import { api } from './api';

describe('api', () => {
	beforeEach(() => {
		mockGet.mockReset();
	});

	it('loads generations', async () => {
		const generations = [{ name: 'generation-i' }];
		mockGet.mockResolvedValue({ data: generations, headers: {} });

		await expect(api.getGenerations()).resolves.toEqual(generations);
		expect(mockGet).toHaveBeenCalledWith('/generations');
	});

	it('loads types', async () => {
		mockGet.mockResolvedValue({
			data: ['fire', 'water'],
			headers: { 'content-type': 'application/json' },
		});

		await expect(api.getTypes()).resolves.toEqual(['fire', 'water']);
		expect(mockGet).toHaveBeenCalledWith('/types');
	});

	it('loads Pokémon details and supports the route loader', async () => {
		const pokemon = { number: 25, name: 'Pikachu' };
		mockGet.mockResolvedValue({ data: pokemon, headers: {} });

		await expect(pokemonDetailsLoader({ params: { pokemonId: '25' } } as never)).resolves.toEqual(
			pokemon,
		);
		expect(mockGet).toHaveBeenCalledWith('/pokemon/25');
	});

	it('loads paginated Pokémon with the default page', async () => {
		const items = [{ number: 1 }];
		mockGet.mockResolvedValue({
			data: items,
			headers: { 'x-total-items': '151' },
		});

		await expect(api.getPokemonList()).resolves.toEqual({ items, total: 151 });
		expect(mockGet).toHaveBeenCalledWith('pokemon', {
			params: { generation: undefined, page: 1, search: undefined, types: undefined },
		});
	});

	it('loads paginated Pokémon with filters', async () => {
		mockGet.mockResolvedValue({ data: [], headers: { 'x-total-items': '0' } });

		await api.getPokemonList({
			generation: 'generation-i',
			search: 'saur',
			types: ['grass'],
			page: 2,
		});

		expect(mockGet).toHaveBeenCalledWith('pokemon', {
			params: {
				generation: 'generation-i',
				search: 'saur',
				types: ['grass'],
				page: 2,
			},
		});
	});

	it('rejects HTML responses from the non-paginated API', async () => {
		mockGet.mockResolvedValue({
			data: '<html></html>',
			headers: { 'content-type': 'text/html' },
		});

		await expect(api.getTypes()).rejects.toMatchObject({ status: 500 });
	});

	it('converts non-paginated network failures to a route error', async () => {
		mockGet.mockRejectedValue(new Error('offline'));

		await expect(api.getPokemon(1)).rejects.toMatchObject({ status: 500 });
	});

	it('converts paginated network failures to a route error', async () => {
		mockGet.mockRejectedValue(new Error('offline'));

		await expect(api.getPokemonList()).rejects.toMatchObject({ status: 500 });
	});
});
