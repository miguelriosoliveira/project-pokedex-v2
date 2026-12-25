import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockGetPokemonList } = vi.hoisted(() => ({
	mockGetPokemonList: vi.fn(),
}));

vi.mock('../services/api', async importOriginal => {
	const actual = await importOriginal<typeof import('../services/api')>();
	return {
		...actual,
		api: {
			...actual.api,
			getPokemonList: mockGetPokemonList,
		},
	};
});

import type { Pokemon, Type } from '../services/api';

import { PokemonList } from './PokemonList';

const charmander: Pokemon = {
	number: 4,
	display_name: 'Charmander',
	types: ['fire'],
	sprite: 'charmander.png',
};

function renderPokemonList() {
	const router = createMemoryRouter(
		[
			{
				path: '/generation/:generationName',
				loader: () => ({
					types: ['fire', 'water'] satisfies Type[],
					pokemons: { items: [charmander], total: 1 },
				}),
				element: <PokemonList />,
			},
		],
		{ initialEntries: ['/generation/generation-i'] },
	);

	return render(<RouterProvider router={router} />);
}

describe('PokemonList', () => {
	beforeEach(() => {
		mockGetPokemonList.mockReset();
		mockGetPokemonList.mockResolvedValue({ items: [charmander], total: 1 });
	});

	afterEach(() => {
		vi.useRealTimers();
		cleanup();
	});

	it('reloads the list when a type filter is selected', async () => {
		renderPokemonList();

		fireEvent.click(await screen.findByRole('button', { name: 'fire' }));

		await waitFor(() =>
			expect(mockGetPokemonList).toHaveBeenCalledWith({
				generation: 'generation-i',
				search: '',
				types: ['fire'],
				page: 1,
			}),
		);
	});

	it('reloads the list from the search form', async () => {
		renderPokemonList();
		const input = await screen.findByPlaceholderText('Name or Number');
		const form = input.closest('form');
		if (!form) {
			throw new Error('Search input is not inside a form');
		}

		fireEvent.change(input, { target: { value: 'char' } });
		fireEvent.submit(form);

		await waitFor(() =>
			expect(mockGetPokemonList).toHaveBeenCalledWith({
				generation: 'generation-i',
				search: 'char',
				types: [],
				page: 1,
			}),
		);
	});

	it('reloads the list after the search debounce', async () => {
		renderPokemonList();
		const input = await screen.findByPlaceholderText('Name or Number');
		vi.useFakeTimers();

		fireEvent.change(input, { target: { value: 'saur' } });
		await vi.advanceTimersByTimeAsync(500);

		expect(mockGetPokemonList).toHaveBeenCalledWith({
			generation: 'generation-i',
			search: 'saur',
			types: [],
			page: 1,
		});
	});

	it('loads the next page near the bottom of the list', async () => {
		const { container } = renderPokemonList();
		await screen.findByText('Charmander #4');
		const scroller = container.querySelector<HTMLElement>('.overflow-y-auto');
		if (!scroller) {
			throw new Error('Pokemon list scroller was not rendered');
		}

		Object.defineProperties(scroller, {
			scrollHeight: { value: 1_000 },
			scrollTop: { value: 850 },
			clientHeight: { value: 100 },
		});
		fireEvent.scroll(scroller);

		await waitFor(() =>
			expect(mockGetPokemonList).toHaveBeenCalledWith({
				generation: 'generation-i',
				search: '',
				types: [],
				page: 2,
			}),
		);
	});
});
