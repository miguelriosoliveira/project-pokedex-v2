import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const { mockCreateBrowserRouter } = vi.hoisted(() => ({
	mockCreateBrowserRouter: vi.fn((_routes: unknown[]) => ({ routes: true })),
}));

vi.mock('react-router-dom', async importOriginal => {
	const actual = await importOriginal<typeof import('react-router-dom')>();
	return {
		...actual,
		createBrowserRouter: mockCreateBrowserRouter,
		RouterProvider: () => <p>Router content</p>,
	};
});

import { Router } from './Router';

describe('Router', () => {
	it('builds and renders the browser router', () => {
		render(<Router />);

		expect(screen.getByText('Router content')).toBeInTheDocument();
		expect(mockCreateBrowserRouter).toHaveBeenCalledOnce();
		expect(mockCreateBrowserRouter.mock.calls[0]?.[0]).toHaveLength(2);
	});
});
