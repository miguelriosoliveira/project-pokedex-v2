import classNames from 'classnames';
import type { ImgHTMLAttributes } from 'react';

export const SPRITE_SIZE = 475;

interface SpriteProps extends ImgHTMLAttributes<HTMLImageElement> {
	name: string;
	imgSrc: string;
}

export function Sprite({
	name,
	imgSrc,
	className,
	width = SPRITE_SIZE,
	height = SPRITE_SIZE,
	loading = 'lazy',
	decoding = 'async',
	...props
}: SpriteProps) {
	return (
		<img
			loading={loading}
			decoding={decoding}
			width={width}
			height={height}
			src={imgSrc}
			alt={name}
			className={classNames('aspect-square w-full object-contain', className)}
			{...props}
		/>
	);
}
