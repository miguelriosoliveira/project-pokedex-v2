import { splitEvolutionBranches } from './evolution';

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
