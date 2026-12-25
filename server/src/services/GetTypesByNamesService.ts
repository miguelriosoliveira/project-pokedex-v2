import type { TypesRepository } from '../repositories';

export class GetTypesByNamesService {
	constructor(private readonly typesRepository: TypesRepository) {}

	public async execute(typeNames: string[]) {
		return this.typesRepository.findManyByNames(typeNames);
	}
}
