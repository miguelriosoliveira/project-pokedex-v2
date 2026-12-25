import { createFakeEvolutionChain, splitEvolutionBranches } from './evolution';

describe('splitEvolutionBranches', () => {
	it('returns empty branches for an empty input', () => {
		expect(splitEvolutionBranches([])).toEqual({ common: [], variants: [] });
	});

	it('keeps a linear chain in common', () => {
		expect(splitEvolutionBranches([['charmander', 'charmeleon', 'charizard']])).toEqual({
			common: ['charmander', 'charmeleon', 'charizard'],
			variants: [],
		});
	});

	describe('createFakeEvolutionChain', () => {
		it('creates an empty evolution chain for a species', () => {
			expect(createFakeEvolutionChain({ name: 'ditto', number: 132 })).toMatchObject({
				chain: {
					evolves_to: [],
					species: {
						name: 'ditto',
						url: 'https://pokeapi.co/api/v2/pokemon-species/132/',
					},
				},
			});
		});
	});

	it('puts the shared species in common and each branch in variants', () => {
		expect(
			splitEvolutionBranches([
				['charcadet', 'armarouge'],
				['charcadet', 'ceruledge'],
			]),
		).toEqual({
			common: ['charcadet'],
			variants: [['armarouge'], ['ceruledge']],
		});
	});

	it('keeps each branched path in order', () => {
		expect(
			splitEvolutionBranches([
				['wurmple', 'silcoon', 'beautifly'],
				['wurmple', 'cascoon', 'dustox'],
			]),
		).toEqual({
			common: ['wurmple'],
			variants: [
				['silcoon', 'beautifly'],
				['cascoon', 'dustox'],
			],
		});
	});

	it('keeps a common path shared by more than two branches', () => {
		expect(
			splitEvolutionBranches([
				['eevee', 'vaporeon'],
				['eevee', 'jolteon'],
				['eevee', 'flareon'],
			]),
		).toEqual({
			common: ['eevee'],
			variants: [['vaporeon'], ['jolteon'], ['flareon']],
		});
	});
});
