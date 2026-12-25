import { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';

import { routes } from '../config';
import type { Generation } from '../services';

import { Sprite } from './Sprite';

interface Props {
	readonly generation: Generation;
}

export function GenerationCard({ generation }: Props) {
	const navigate = useNavigate();

	return (
		<button
			type="button"
			className="w-full cursor-pointer rounded-lg border border-black bg-gradient-to-r from-green-400 via-red-400 to-blue-400 p-1 transition-colors hover:border-zinc-500 hover:brightness-105 lg:p-2 shadow-md shadow-black/70"
			onClick={() => navigate(routes.pokemonList(generation.name))}
		>
			<div className="flex w-full flex-col items-center rounded-lg border border-black bg-white">
				<p className="w-full rounded-t-md bg-black font-bold text-white capitalize text-sm p-1">
					{generation.display_name} ({generation.region})
				</p>
				<div className="flex w-full items-stretch gap-2 p-2">
					{generation.starters.map((starter, index, array) => (
						<Fragment key={starter.name}>
							<div className="min-w-0 flex-1">
								<Sprite name={starter.name} imgSrc={starter.sprite} />
							</div>
							{index < array.length - 1 && <div className="w-px shrink-0 bg-zinc-200" />}
						</Fragment>
					))}
				</div>
			</div>
		</button>
	);
}
