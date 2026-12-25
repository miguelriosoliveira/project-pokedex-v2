import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
	client: {
		game: {
			listGenerations: vi.fn(),
			getGenerationByName: vi.fn(),
		},
		pokemon: {
			listTypes: vi.fn(),
			getTypeByName: vi.fn(),
			listPokemonSpecies: vi.fn(),
			getPokemonSpeciesByName: vi.fn(),
			getPokemonById: vi.fn(),
		},
		evolution: {
			getEvolutionChainById: vi.fn(),
		},
	},
	connect: vi.fn(),
	disconnect: vi.fn(),
	replaceDocuments: vi.fn(),
	models: {
		Generation: { name: 'Generation' },
		Pokemon: { name: 'Pokemon' },
		Type: { name: 'Type' },
	},
}));

vi.mock('pokenode-ts', () => ({
	MainClient: vi.fn(function MainClient() {
		return mocks.client;
	}),
}));

vi.mock('../config/database', () => ({
	db: {
		connect: mocks.connect,
		disconnect: mocks.disconnect,
	},
}));

vi.mock('../config/env', () => ({
	ENV: {
		MONGO_URL: 'mongodb://localhost/pokedex',
	},
}));

vi.mock('../models', () => mocks.models);

vi.mock('../utils', async importOriginal => {
	const actual = await importOriginal<typeof import('../utils')>();
	return {
		...actual,
		replaceDocuments: mocks.replaceDocuments,
	};
});

function configureSuccessfulApi() {
	mocks.client.game.listGenerations.mockResolvedValue({
		results: [{ name: 'generation-i' }],
	});
	mocks.client.game.getGenerationByName.mockResolvedValue({
		id: 1,
		name: 'generation-i',
		main_region: { name: 'kanto' },
		pokemon_species: [
			{ name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon-species/1/' },
			{ name: 'squirtle', url: 'https://pokeapi.co/api/v2/pokemon-species/7/' },
			{ name: 'charmander', url: 'https://pokeapi.co/api/v2/pokemon-species/4/' },
		],
	});
	mocks.client.pokemon.listTypes.mockResolvedValue({
		results: [{ name: 'stellar' }, { name: 'fire' }],
	});
	mocks.client.pokemon.getTypeByName.mockResolvedValue({
		name: 'fire',
		damage_relations: {
			double_damage_from: [{ name: 'water' }],
			double_damage_to: [{ name: 'grass' }],
			half_damage_from: [{ name: 'fire' }],
			half_damage_to: [{ name: 'water' }],
			no_damage_from: [{ name: 'normal' }],
			no_damage_to: [{ name: 'ghost' }],
		},
	});
	mocks.client.pokemon.listPokemonSpecies.mockImplementation((offset?: number) =>
		Promise.resolve(
			offset === undefined
				? { count: 3 }
				: { results: [{ name: 'alpha' }, { name: 'beta' }, { name: 'gamma' }] },
		),
	);
	mocks.client.pokemon.getPokemonSpeciesByName.mockImplementation((name: string) => {
		const starters: Record<string, object> = {
			bulbasaur: { id: 1, name, pokedex_numbers: [{ entry_number: 1 }] },
			charmander: { id: 4, name, pokedex_numbers: [{ entry_number: 4 }] },
			squirtle: { id: 7, name, pokedex_numbers: [{ entry_number: 7 }] },
		};
		const pokemon: Record<string, object> = {
			alpha: {
				id: 101,
				name,
				names: [{ language: { name: 'en' }, name: 'Alpha' }],
				generation: { name: 'generation-i' },
				flavor_text_entries: [{ language: { name: 'en' }, flavor_text: 'Alpha text' }],
				evolution_chain: { url: 'https://pokeapi.co/api/v2/evolution-chain/10/' },
				forms: [{ name: 'alpha' }],
			},
			beta: {
				id: 102,
				name,
				names: [],
				generation: { name: 'generation-i' },
				flavor_text_entries: [],
				evolution_chain: { url: 'https://pokeapi.co/api/v2/evolution-chain/11/' },
				forms: [{ name: 'beta' }],
			},
			gamma: {
				id: 103,
				name,
				names: [{ language: { name: 'fr' }, name: 'Gamma' }],
				generation: { name: 'generation-i' },
				flavor_text_entries: [{ language: { name: 'fr' }, flavor_text: 'Texte gamma' }],
				evolution_chain: null,
				forms: [{ name: 'gamma' }],
			},
		};
		return Promise.resolve(starters[name] ?? pokemon[name]);
	});
	mocks.client.evolution.getEvolutionChainById.mockImplementation((id: number) =>
		Promise.resolve(
			id === 10
				? {
						chain: {
							species: { name: 'alpha' },
							evolves_to: [
								{
									species: { name: 'alpha-mid' },
									evolves_to: [],
								},
							],
						},
					}
				: {
						chain: {
							species: { name: 'beta' },
							evolves_to: [
								{ species: { name: 'beta-left' }, evolves_to: [] },
								{ species: { name: 'beta-right' }, evolves_to: [] },
							],
						},
					},
		),
	);
	mocks.client.pokemon.getPokemonById.mockImplementation((id: number) =>
		Promise.resolve({
			types: [{ type: { name: 'normal' } }],
			forms: [{ name: `form-${id}` }],
			sprites: {
				other:
					id === 103
						? undefined
						: {
								'official-artwork': {
									front_default: `pokemon-${id}.png`,
								},
							},
			},
		}),
	);
}

describe('populateDb command', () => {
	beforeEach(() => {
		vi.resetModules();
		mocks.connect.mockReset();
		mocks.disconnect.mockReset();
		mocks.replaceDocuments.mockReset();
		mocks.client.game.listGenerations.mockReset();
		mocks.client.game.getGenerationByName.mockReset();
		mocks.client.pokemon.listTypes.mockReset();
		mocks.client.pokemon.getTypeByName.mockReset();
		mocks.client.pokemon.listPokemonSpecies.mockReset();
		mocks.client.pokemon.getPokemonSpeciesByName.mockReset();
		mocks.client.pokemon.getPokemonById.mockReset();
		mocks.client.evolution.getEvolutionChainById.mockReset();
		vi.spyOn(console, 'log').mockImplementation(() => undefined);
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('loads generations, types, and Pokémon through the command seam', async () => {
		configureSuccessfulApi();
		mocks.connect.mockResolvedValue(undefined);
		mocks.disconnect.mockResolvedValue(undefined);
		mocks.replaceDocuments.mockResolvedValue(undefined);

		await import('./populateDb');
		await vi.waitFor(() => expect(mocks.disconnect).toHaveBeenCalledOnce());

		expect(mocks.connect).toHaveBeenCalledWith('mongodb://localhost/pokedex');
		expect(mocks.replaceDocuments).toHaveBeenCalledTimes(3);
		const savedGenerations = mocks.replaceDocuments.mock.calls.find(
			([model]) => model === mocks.models.Generation,
		)?.[2];
		expect(savedGenerations).toEqual([
			expect.objectContaining({
				name: 'generation-i',
				starters: [1, 4, 7],
			}),
		]);
		const savedTypes = mocks.replaceDocuments.mock.calls.find(
			([model]) => model === mocks.models.Type,
		)?.[2];
		expect(savedTypes).toHaveLength(1);
		const savedPokemons = mocks.replaceDocuments.mock.calls.find(
			([model]) => model === mocks.models.Pokemon,
		)?.[2];
		expect(savedPokemons).toEqual([
			expect.objectContaining({
				number: 101,
				display_name: 'Alpha',
				description: 'Alpha text',
				evolution_chain: ['alpha', 'alpha-mid'],
				sprite: 'pokemon-101.png',
			}),
			expect.objectContaining({
				number: 102,
				display_name: 'beta',
				description: '',
				evolution_chain: [
					['beta', 'beta-left'],
					['beta', 'beta-right'],
				],
			}),
			expect.objectContaining({
				number: 103,
				display_name: 'gamma',
				description: '',
				evolution_chain: ['gamma'],
				sprite: '',
			}),
		]);
	});

	it('reports a database connection failure and exits non-zero', async () => {
		const error = new Error('database unavailable');
		mocks.connect.mockRejectedValue(error);
		const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);

		await import('./populateDb');
		await vi.waitFor(() => expect(exitSpy).toHaveBeenCalledWith(1));

		expect(errorSpy).toHaveBeenCalledWith(error);
		expect(mocks.disconnect).not.toHaveBeenCalled();
	});
});
