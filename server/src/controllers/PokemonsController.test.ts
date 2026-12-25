import { StatusCodes } from 'http-status-codes';
import type { Mongoose } from 'mongoose';
import supertest, { type Response } from 'supertest';

import { app } from '../app';
import { TOTAL_ITEMS_HEADER } from '../config/constants';
import { db } from '../config/database';
import { Pokemon, Type } from '../models';
import { createFakeDb } from '../utils/tests';

const request = supertest(app);
let dbInstance: Mongoose;

function createPokemon(
	number: number,
	name: string,
	types: string[],
	details: { generation?: string; evolutionChain?: string[][] } = {},
) {
	return {
		number,
		name,
		display_name: name.replace(/^./, character => character.toUpperCase()),
		types,
		sprite: `path/to/${name}/sprite.png`,
		...(details.generation ? { generation: details.generation } : {}),
		...(details.evolutionChain ? { evolution_chain: details.evolutionChain } : {}),
	};
}

type PokemonFixture = ReturnType<typeof createPokemon>;

const bulbasaur = createPokemon(1, 'bulbasaur', ['grass', 'poison']);
const ivysaur = createPokemon(2, 'ivysaur', ['grass', 'poison']);
const charmander = createPokemon(4, 'charmander', ['fire']);
const squirtle = createPokemon(7, 'squirtle', ['water']);

async function seedPokemons(pokemons: PokemonFixture[]) {
	await Pokemon.insertMany(pokemons);
}

function listItem(pokemon: PokemonFixture) {
	return {
		number: pokemon.number,
		display_name: pokemon.display_name,
		types: pokemon.types,
		sprite: pokemon.sprite,
	};
}

function expectPokemonPage(response: Response, pokemons: PokemonFixture[], total: number) {
	expect(response.statusCode).toBe(StatusCodes.OK);
	expect(response.headers[TOTAL_ITEMS_HEADER]).toBe(String(total));
	expect(response.body).toStrictEqual(pokemons.map(listItem));
}

function expectEvolutionNames(response: Response, common: string[], variants: string[][]) {
	expect(response.statusCode).toBe(StatusCodes.OK);
	expect(
		response.body.evolution_chain.common.map((pokemon: { name: string }) => pokemon.name),
	).toEqual(common);
	expect(
		response.body.evolution_chain.variant.map((branch: Array<{ name: string }>) =>
			branch.map(pokemon => pokemon.name),
		),
	).toEqual(variants);
}

beforeAll(async () => {
	const fakeDb = await createFakeDb();
	dbInstance = await db.connect(fakeDb.getUri());
});

beforeEach(async () => {
	await dbInstance.connection.dropDatabase();
});

describe('PokemonsController', () => {
	describe('#getAll', () => {
		it('should return a page of pokemons sorted by number', async () => {
			await seedPokemons([charmander, squirtle, bulbasaur]);

			const response = await request.get('/pokemon');

			expectPokemonPage(response, [bulbasaur, charmander, squirtle], 3);
		});

		it('should return a page of pokemons of a generation that is not in the hardcoded list', async () => {
			const foo = createPokemon(1000, 'foo', ['normal'], {
				generation: 'generation-x',
			});
			const firstGenerationBulbasaur = createPokemon(1, 'bulbasaur', ['grass', 'poison'], {
				generation: 'generation-i',
			});
			await seedPokemons([foo, firstGenerationBulbasaur]);

			const response = await request.get('/pokemon').query({ generation: 'generation-x' });

			expectPokemonPage(response, [foo], 1);
		});

		it('should return a page of pokemons of a generation', async () => {
			const treecko = createPokemon(252, 'treecko', ['grass'], {
				generation: 'generation-iii',
			});
			const chikorita = createPokemon(152, 'chikorita', ['grass'], {
				generation: 'generation-ii',
			});
			const firstGenerationBulbasaur = createPokemon(1, 'bulbasaur', ['grass', 'poison'], {
				generation: 'generation-i',
			});
			await seedPokemons([treecko, chikorita, firstGenerationBulbasaur]);

			const response = await request.get('/pokemon').query({ generation: 'generation-ii' });

			expectPokemonPage(response, [chikorita], 1);
		});

		it('should return a page of pokemons of a type set', async () => {
			await seedPokemons([charmander, squirtle, bulbasaur]);

			const response = await request.get('/pokemon').query({ 'types[]': ['water'] });

			expectPokemonPage(response, [squirtle], 1);
		});

		it('accepts a single type query parameter', async () => {
			await seedPokemons([charmander, squirtle]);

			const response = await request.get('/pokemon').query({ types: 'water' });

			expectPokemonPage(response, [squirtle], 1);
		});

		it('should return a page of pokemons containing a piece of the name', async () => {
			await seedPokemons([charmander, squirtle, ivysaur, bulbasaur]);

			const response = await request.get('/pokemon').query({ search: 'saur' });

			expectPokemonPage(response, [bulbasaur, ivysaur], 2);
		});

		it('should return a page of a single pokemon by its number', async () => {
			await seedPokemons([charmander, squirtle, ivysaur, bulbasaur]);

			const response = await request.get('/pokemon').query({ search: '2' });

			expectPokemonPage(response, [ivysaur], 1);
		});

		it('should return the second page of pokemons', async () => {
			await seedPokemons([charmander, squirtle, ivysaur, bulbasaur]);

			const response = await request.get('/pokemon').query({ page: 2, page_size: 2 });

			expectPokemonPage(response, [charmander, squirtle], 4);
		});

		it('should fail when page is invalid', async () => {
			const response = await request.get('/pokemon').query({ page: 0 });

			expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
		});
	});

	describe('#getOne', () => {
		it('should fail when number is invalid', async () => {
			const response = await request.get('/pokemon/0');

			expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
		});

		it('should return both branches of a split evolution chain', async () => {
			const evolutionChain = [
				['charcadet', 'armarouge'],
				['charcadet', 'ceruledge'],
			];
			await seedPokemons([
				createPokemon(935, 'charcadet', ['fire'], { evolutionChain }),
				createPokemon(936, 'armarouge', ['fire', 'psychic'], { evolutionChain }),
				createPokemon(937, 'ceruledge', ['fire', 'ghost'], { evolutionChain }),
			]);
			await Type.insertMany([{ name: 'fire' }, { name: 'psychic' }, { name: 'ghost' }]);

			const response = await request.get('/pokemon/935');

			expectEvolutionNames(response, ['charcadet'], [['armarouge'], ['ceruledge']]);
		});

		it('should keep each branched evolution path together', async () => {
			const evolutionChain = [
				['wurmple', 'silcoon', 'beautifly'],
				['wurmple', 'cascoon', 'dustox'],
			];
			await seedPokemons([
				createPokemon(265, 'wurmple', ['bug'], { evolutionChain }),
				createPokemon(266, 'silcoon', ['bug'], { evolutionChain }),
				createPokemon(267, 'beautifly', ['bug', 'flying'], { evolutionChain }),
				createPokemon(268, 'cascoon', ['bug'], { evolutionChain }),
				createPokemon(269, 'dustox', ['bug', 'poison'], { evolutionChain }),
			]);

			const response = await request.get('/pokemon/265');

			expectEvolutionNames(
				response,
				['wurmple'],
				[
					['silcoon', 'beautifly'],
					['cascoon', 'dustox'],
				],
			);
		});
	});
});
