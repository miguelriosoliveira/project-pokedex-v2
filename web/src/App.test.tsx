import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { App } from './App';

describe('App', () => {
	it('renders its route content', () => {
		render(<App>Page content</App>);

		expect(screen.getByRole('main')).toHaveTextContent('Page content');
	});
});
