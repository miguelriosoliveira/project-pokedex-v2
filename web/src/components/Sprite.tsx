import classNames from 'classnames';
import { type ImgHTMLAttributes, useEffect, useRef, useState } from 'react';

export const SPRITE_SIZE = 475;

export type SpriteLoaderVariant = 'minimal' | 'wobble';

interface SpriteProps extends ImgHTMLAttributes<HTMLImageElement> {
	name: string;
	imgSrc: string;
	loaderVariant?: SpriteLoaderVariant;
	imgClassName?: string;
}

function PokeballLoader({ variant }: Readonly<{ variant: SpriteLoaderVariant }>) {
	if (variant === 'wobble') {
		return (
			<svg
				aria-hidden="true"
				data-loader="wobble"
				viewBox="0 0 100 100"
				className="pointer-events-none col-start-1 row-start-1 aspect-square w-2/5 origin-[50%_82%] animate-pokeball-wobble motion-reduce:animate-none"
			>
				<path d="M6 50 A44 44 0 0 1 94 50 Z" fill="#ef4444" />
				<path d="M94 50 A44 44 0 0 1 6 50 Z" fill="#ffffff" />
				<circle cx="50" cy="50" r="44" fill="none" stroke="#18181b" strokeWidth="7" />
				<line x1="6" y1="50" x2="94" y2="50" stroke="#18181b" strokeWidth="7" />
				<circle cx="50" cy="50" r="14" fill="#ffffff" stroke="#18181b" strokeWidth="7" />
				<circle cx="50" cy="50" r="5" fill="#e4e4e7" />
			</svg>
		);
	}

	return (
		<svg
			aria-hidden="true"
			data-loader="minimal"
			viewBox="0 0 100 100"
			className="pointer-events-none col-start-1 row-start-1 aspect-square w-2/5 animate-pulse text-zinc-300 motion-reduce:animate-none"
		>
			<circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="8" />
			<line x1="6" y1="50" x2="36" y2="50" stroke="currentColor" strokeWidth="8" />
			<line x1="64" y1="50" x2="94" y2="50" stroke="currentColor" strokeWidth="8" />
			<circle cx="50" cy="50" r="13" fill="none" stroke="currentColor" strokeWidth="8" />
		</svg>
	);
}

export function Sprite({
	name,
	imgSrc,
	className,
	imgClassName,
	loaderVariant = 'minimal',
	width = SPRITE_SIZE,
	height = SPRITE_SIZE,
	loading = 'lazy',
	decoding = 'async',
	onLoad,
	onError,
	...props
}: Readonly<SpriteProps>) {
	const imgRef = useRef<HTMLImageElement>(null);
	const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
	const [failedSrc, setFailedSrc] = useState<string | null>(null);

	useEffect(() => {
		const img = imgRef.current;
		if (imgSrc && img?.complete && img.naturalWidth > 0) {
			setLoadedSrc(imgSrc);
		}
	}, [imgSrc]);

	const isLoaded = Boolean(imgSrc) && loadedSrc === imgSrc;
	const hasFailed = !imgSrc || failedSrc === imgSrc;
	const showLoader = !isLoaded && !hasFailed;

	return (
		<div className={classNames('relative grid aspect-square w-full place-items-center', className)}>
			{showLoader && <PokeballLoader variant={loaderVariant} />}
			<img
				ref={imgRef}
				loading={loading}
				decoding={decoding}
				width={width}
				height={height}
				src={imgSrc}
				alt={name}
				onLoad={event => {
					setLoadedSrc(imgSrc);
					onLoad?.(event);
				}}
				onError={event => {
					setFailedSrc(imgSrc);
					onError?.(event);
				}}
				className={classNames(
					'col-start-1 row-start-1 aspect-square w-full object-contain transition-opacity duration-300',
					isLoaded ? 'opacity-100' : 'opacity-0',
					imgClassName,
				)}
				{...props}
			/>
		</div>
	);
}
