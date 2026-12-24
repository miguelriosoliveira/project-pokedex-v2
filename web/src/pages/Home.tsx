import { useLoaderData, useNavigate } from 'react-router-dom';

import { Button, GenerationCard } from '../components';
import { routes } from '../config';
import { api, type Generation } from '../services';

export async function homeLoader() {
	return api.getGenerations();
}

export function Home() {
	const navigate = useNavigate();
	const generations = useLoaderData() as Generation[];

	return (
		<div className="flex flex-col items-center gap-5 overflow-auto">
			<img
				src="images/pokemon-logo.png"
				alt="Pokémon logo"
				width={1200}
				height={442}
				className="aspect-[1200/442] w-80 max-w-full"
			/>
			<Button onClick={() => navigate(routes.search())}>SEARCH ALL</Button>
			<div className="grid w-full gap-2 lg:grid-cols-3 lg:gap-6">
				{generations.map(generation => (
					<GenerationCard key={generation.name} generation={generation} />
				))}
			</div>
		</div>
	);
}
