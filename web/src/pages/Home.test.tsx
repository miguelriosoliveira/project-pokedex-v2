import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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

import { ErrorElement } from '../components';
import { Home, homeLoader } from './Home';

function renderHomeRoute() {
	const router = createMemoryRouter(
		[
			{
				path: '/',
				errorElement: <ErrorElement />,
				loader: homeLoader,
				element: <Home />,
			},
			{
				path: '/search',
				element: <p>Search route</p>,
			},
			{
				path: '/:generationName',
				element: <p>Generation route</p>,
			},
		],
		{ initialEntries: ['/'] },
	);

	return { ...render(<RouterProvider router={router} />), router };
}

describe('Home route', () => {
	beforeEach(() => {
		mockGet.mockReset();
	});

	afterEach(() => {
		cleanup();
	});

	it('reserves space for the logo and starter sprites before images load', async () => {
		mockGet.mockResolvedValue({
			data: [
				{
					name: 'generation-i',
					display_name: 'Generation I',
					region: 'kanto',
					starters: [
						{ name: 'bulbasaur', number: 1, sprite: 'bulbasaur.png' },
						{ name: 'charmander', number: 4, sprite: 'charmander.png' },
						{ name: 'squirtle', number: 7, sprite: 'squirtle.png' },
					],
				},
			],
			status: 200,
			headers: { 'content-type': 'application/json' },
		});

		renderHomeRoute();

		const logo = await screen.findByRole('img', { name: 'Pokémon logo' });
		expect(logo).toHaveAttribute('width', '1200');
		expect(logo).toHaveAttribute('height', '442');
		expect(logo).toHaveClass('aspect-[1200/442]');

		for (const starter of ['bulbasaur', 'charmander', 'squirtle']) {
			const sprite = screen.getByRole('img', { name: starter });
			expect(sprite).toHaveAttribute('width', '475');
			expect(sprite).toHaveAttribute('height', '475');
			expect(sprite).toHaveClass('aspect-square', 'w-full');
		}
	});

	it('does not show the unexpected-error page when the generations request returns 200 HTML', async () => {
		mockGet.mockResolvedValue({
			data: '<!doctype html><html><body>Vite</body></html>',
			status: 200,
			headers: { 'content-type': 'text/html' },
		});

		renderHomeRoute();

		expect(await screen.findByText(/our servers are in maintenance time/i)).toBeInTheDocument();
		expect(screen.queryByText(/something unexpected happening/i)).not.toBeInTheDocument();
	});

	it('navigates to the global search', async () => {
		mockGet.mockResolvedValue({
			data: [],
			status: 200,
			headers: { 'content-type': 'application/json' },
		});
		renderHomeRoute();

		fireEvent.click(await screen.findByRole('button', { name: 'SEARCH ALL' }));

		expect(await screen.findByText('Search route')).toBeInTheDocument();
	});

	it('navigates to a generation from its card', async () => {
		mockGet.mockResolvedValue({
			data: [
				{
					name: 'generation-i',
					display_name: 'Generation I',
					region: 'kanto',
					starters: [],
				},
			],
			status: 200,
			headers: { 'content-type': 'application/json' },
		});
		const { router } = renderHomeRoute();

		fireEvent.click(await screen.findByRole('button', { name: /Generation I/ }));

		await waitFor(() => expect(router.state.location.pathname).toBe('/generation-i'));
	});
});
