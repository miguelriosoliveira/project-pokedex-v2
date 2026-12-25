import { createType } from './tests/types';
import { getTypeMatchups, getWeaknesses } from './weaknesses';

describe('getTypeMatchups', () => {
	it('splits defensive and offensive matchups for a normal type', () => {
		const normal = createType({
			name: 'normal',
			double_damage_from: ['fighting'],
			half_damage_from: [],
			no_damage_from: ['ghost'],
			double_damage_to: [],
			half_damage_to: ['rock', 'steel'],
			no_damage_to: ['ghost'],
		});

		expect(getTypeMatchups([normal])).toEqual({
			double_damage_from: ['fighting'],
			half_damage_from: [],
			no_damage_from: ['ghost'],
			double_damage_to: [],
			half_damage_to: ['rock', 'steel'],
			no_damage_to: ['ghost'],
		});
	});

	it('sorts every matchup bucket alphabetically', () => {
		const type = createType({
			name: 'test',
			double_damage_from: ['water', 'fire'],
			half_damage_from: ['ground', 'electric'],
			no_damage_from: ['ghost', 'flying'],
			double_damage_to: ['psychic', 'dark'],
			half_damage_to: ['steel', 'rock'],
			no_damage_to: ['normal', 'fairy'],
		});

		expect(getTypeMatchups([type])).toEqual({
			double_damage_from: ['fire', 'water'],
			half_damage_from: ['electric', 'ground'],
			no_damage_from: ['flying', 'ghost'],
			double_damage_to: ['dark', 'psychic'],
			half_damage_to: ['rock', 'steel'],
			no_damage_to: ['fairy', 'normal'],
		});
	});

	it('uses neutral outgoing damage when another type has an offensive relation', () => {
		const neutral = createType({ name: 'neutral' });
		const fire = createType({ name: 'fire', double_damage_to: ['grass'] });

		expect(getTypeMatchups([neutral, fire]).double_damage_to).toEqual(['grass']);
	});
});

describe('getWeaknesses', () => {
	it('only lists types that deal super-effective damage', () => {
		const normal = createType({
			name: 'normal',
			double_damage_from: ['fighting'],
			half_damage_from: [],
			no_damage_from: ['ghost'],
			half_damage_to: ['rock', 'steel'],
			no_damage_to: ['ghost'],
		});

		expect(getWeaknesses([normal])).toEqual(['fighting']);
	});

	it('cancels a super-effective hit that the other type resists', () => {
		const grass = createType({
			name: 'grass',
			double_damage_from: ['bug', 'fire', 'flying', 'ice', 'poison'],
			half_damage_from: ['electric', 'grass', 'ground', 'water'],
			no_damage_from: [],
		});
		const poison = createType({
			name: 'poison',
			double_damage_from: ['ground', 'psychic'],
			half_damage_from: ['bug', 'fairy', 'fighting', 'grass', 'poison'],
			no_damage_from: [],
		});

		expect(getWeaknesses([grass, poison])).toEqual(['fire', 'flying', 'ice', 'psychic']);
	});

	it('omits neutral matchups from every bucket', () => {
		const weakDefender = createType({
			name: 'flying',
			double_damage_from: ['rock'],
			half_damage_from: ['fighting'],
		});
		const resistantDefender = createType({
			name: 'ground',
			double_damage_from: ['water'],
			half_damage_from: ['poison', 'rock'],
		});

		expect(getWeaknesses([weakDefender, resistantDefender])).toEqual(['water']);
	});
});
