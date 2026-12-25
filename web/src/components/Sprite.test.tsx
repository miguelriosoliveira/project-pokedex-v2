import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SPRITE_SIZE, Sprite } from './Sprite';

describe('Sprite', () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it('reserves square space and shows the minimal pokeball loader until loaded', () => {
		const { container } = render(<Sprite name="Bulbasaur" imgSrc="bulbasaur.png" />);

		const img = screen.getByRole('img', { name: 'Bulbasaur' });
		expect(img).toHaveAttribute('width', String(SPRITE_SIZE));
		expect(img).toHaveAttribute('height', String(SPRITE_SIZE));
		expect(img).toHaveAttribute('loading', 'lazy');
		expect(img).toHaveClass('aspect-square', 'w-full', 'object-contain', 'opacity-0');
		expect(container.querySelector('[data-loader="minimal"]')).toBeInTheDocument();

		fireEvent.load(img);

		expect(img).toHaveClass('opacity-100');
		expect(container.querySelector('[data-loader]')).not.toBeInTheDocument();
	});

	it('supports the wobble loader variant, eager loading, and custom image classes', () => {
		const { container } = render(
			<Sprite
				name="Charmander"
				imgSrc="charmander.png"
				loading="eager"
				loaderVariant="wobble"
				imgClassName="scale-110"
			/>,
		);

		const img = screen.getByRole('img', { name: 'Charmander' });
		expect(img).toHaveAttribute('loading', 'eager');
		expect(img).toHaveClass('aspect-square', 'w-full', 'object-contain', 'scale-110');
		expect(container.querySelector('[data-loader="wobble"]')).toBeInTheDocument();
	});

	it('resets the loader when imgSrc changes and hides it if loading fails', () => {
		const { container, rerender } = render(<Sprite name="Bulbasaur" imgSrc="bulbasaur.png" />);
		const img = screen.getByRole('img', { name: 'Bulbasaur' });

		fireEvent.load(img);
		expect(container.querySelector('[data-loader]')).not.toBeInTheDocument();

		rerender(<Sprite name="Ivysaur" imgSrc="ivysaur.png" />);
		expect(container.querySelector('[data-loader="minimal"]')).toBeInTheDocument();

		fireEvent.error(screen.getByRole('img', { name: 'Ivysaur' }));
		expect(container.querySelector('[data-loader]')).not.toBeInTheDocument();
	});

	it('recognizes an image that loaded from the browser cache', () => {
		vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
		vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(475);
		const { container } = render(<Sprite name="Squirtle" imgSrc="squirtle.png" />);

		expect(screen.getByRole('img', { name: 'Squirtle' })).toHaveClass('opacity-100');
		expect(container.querySelector('[data-loader]')).not.toBeInTheDocument();
	});

	it('skips loading UI when the image source is empty', () => {
		const { container } = render(<Sprite name="Unknown" imgSrc="" />);

		expect(container.querySelector('[data-loader]')).not.toBeInTheDocument();
	});
});
