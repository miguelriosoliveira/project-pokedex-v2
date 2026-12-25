import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';

import { ErrorElement } from './Error';

describe('ErrorElement', () => {
	afterEach(() => cleanup());

	it('renders a route response error message', async () => {
		const router = createMemoryRouter(
			[
				{
					path: '/',
					loader: () => {
						throw new Response('Maintenance', { status: 503 });
					},
					errorElement: <ErrorElement />,
					element: <p>page</p>,
				},
			],
			{ initialEntries: ['/'] },
		);

		render(<RouterProvider router={router} />);

		expect(await screen.findByText('Maintenance')).toBeInTheDocument();
	});

	it('renders a safe fallback for unexpected errors', async () => {
		const router = createMemoryRouter(
			[
				{
					path: '/',
					loader: () => {
						throw new Error('secret');
					},
					errorElement: <ErrorElement />,
					element: <p>page</p>,
				},
			],
			{ initialEntries: ['/'] },
		);

		render(<RouterProvider router={router} />);

		expect(await screen.findByText(/something unexpected happening/i)).toBeInTheDocument();
	});
});
