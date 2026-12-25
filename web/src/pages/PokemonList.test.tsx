import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockGetPokemonList, mockGetTypes } = vi.hoisted(() => ({
	mockGetPokemonList: vi.fn(),
	mockGetTypes: vi.fn(),
}));

vi.mock('../services/api', async importOriginal => {
	const actual = await importOriginal<typeof import('../services/api')>();
	return {
		...actual,
		api: {
			...actual.api,
			getPokemonList: mockGetPokemonList,
			getTypes: mockGetTypes,
		},
	};
});

import type { Pokemon, Type } from '../services/api';

import { PokemonList, pokemonListLoader } from './PokemonList';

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
				path: '/previous',
				element: <p>Previous page</p>,
			},
			{
				path: '/generation/:generationName',
				loader: () => ({
					types: ['fire', 'water'] satisfies Type[],
					pokemons: { items: [charmander], total: 1 },
				}),
				element: <PokemonList />,
			},
		],
		{ initialEntries: ['/previous', '/generation/generation-i'], initialIndex: 1 },
	);

	return { ...render(<RouterProvider router={router} />), router };
}

describe('PokemonList', () => {
	beforeEach(() => {
		mockGetPokemonList.mockReset();
		mockGetPokemonList.mockResolvedValue({ items: [charmander], total: 1 });
		mockGetTypes.mockReset();
		mockGetTypes.mockResolvedValue(['fire', 'water']);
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

	it('loads the router data for a generation', async () => {
		const args = { params: { generationName: 'generation-i' } };

		await expect(pokemonListLoader(args as never)).resolves.toEqual({
			types: ['fire', 'water'],
			pokemons: { items: [charmander], total: 1 },
		});
		expect(mockGetPokemonList).toHaveBeenCalledWith({ generation: 'generation-i' });
	});

	it('removes a selected type when it is clicked again', async () => {
		renderPokemonList();
		const fireButton = await screen.findByRole('button', { name: 'fire' });

		fireEvent.click(fireButton);
		await waitFor(() => expect(mockGetPokemonList).toHaveBeenCalledTimes(1));
		fireEvent.click(fireButton);

		await waitFor(() =>
			expect(mockGetPokemonList).toHaveBeenLastCalledWith({
				generation: 'generation-i',
				search: '',
				types: [],
				page: 1,
			}),
		);
	});

	it('clears a pending search before starting another one', async () => {
		renderPokemonList();
		const input = await screen.findByPlaceholderText('Name or Number');
		vi.useFakeTimers();

		fireEvent.change(input, { target: { value: 'char' } });
		fireEvent.change(input, { target: { value: 'saur' } });
		await vi.advanceTimersByTimeAsync(500);

		expect(mockGetPokemonList).toHaveBeenCalledTimes(1);
		expect(mockGetPokemonList).toHaveBeenCalledWith({
			generation: 'generation-i',
			search: 'saur',
			types: [],
			page: 1,
		});
	});

	it('keeps the page unchanged when the list request fails', async () => {
		mockGetPokemonList.mockRejectedValueOnce(new Error('offline'));
		renderPokemonList();

		fireEvent.click(await screen.findByRole('button', { name: 'fire' }));

		await waitFor(() => expect(mockGetPokemonList).toHaveBeenCalledTimes(1));
		expect(screen.getByText('Charmander #4')).toBeInTheDocument();
	});

	it('does not request another page away from the bottom', async () => {
		const { container } = renderPokemonList();
		await screen.findByText('Charmander #4');
		const scroller = container.querySelector<HTMLElement>('.overflow-y-auto');
		if (!scroller) {
			throw new Error('Pokemon list scroller was not rendered');
		}

		Object.defineProperties(scroller, {
			scrollHeight: { value: 1_000 },
			scrollTop: { value: 0 },
			clientHeight: { value: 100 },
		});
		fireEvent.scroll(scroller);

		expect(mockGetPokemonList).not.toHaveBeenCalled();
	});

	it('returns to the previous page', async () => {
		const { router } = renderPokemonList();

		fireEvent.click(await screen.findByRole('button', { name: /back/i }));

		await waitFor(() => expect(router.state.location.pathname).toBe('/previous'));
	});

	it('does not load another page while a request is pending', async () => {
		let finishRequest: ((value: { items: Pokemon[]; total: number }) => void) | undefined;
		mockGetPokemonList.mockImplementationOnce(
			() =>
				new Promise(resolve => {
					finishRequest = resolve;
				}),
		);
		const { container } = renderPokemonList();
		const fireButton = await screen.findByRole('button', { name: 'fire' });
		fireEvent.click(fireButton);
		await waitFor(() => expect(mockGetPokemonList).toHaveBeenCalledTimes(1));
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
		expect(mockGetPokemonList).toHaveBeenCalledTimes(1);

		finishRequest?.({ items: [charmander], total: 1 });
		await waitFor(() => expect(screen.getByText('Charmander #4')).toBeInTheDocument());
	});
});
