import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { SPRITE_SIZE, Sprite } from './Sprite';

describe('Sprite', () => {
	afterEach(() => {
		cleanup();
	});

	it('reserves square space with intrinsic dimensions by default', () => {
		render(<Sprite name="Bulbasaur" imgSrc="bulbasaur.png" />);

		const img = screen.getByRole('img', { name: 'Bulbasaur' });
		expect(img).toHaveAttribute('width', String(SPRITE_SIZE));
		expect(img).toHaveAttribute('height', String(SPRITE_SIZE));
		expect(img).toHaveAttribute('loading', 'lazy');
		expect(img).toHaveClass('aspect-square', 'w-full', 'object-contain');
	});

	it('allows overriding loading strategy and appending custom classes', () => {
		render(
			<Sprite name="Charmander" imgSrc="charmander.png" loading="eager" className="scale-110" />,
		);

		const img = screen.getByRole('img', { name: 'Charmander' });
		expect(img).toHaveAttribute('loading', 'eager');
		expect(img).toHaveClass('aspect-square', 'w-full', 'object-contain', 'scale-110');
	});
});
