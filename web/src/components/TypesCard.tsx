import type { ReactNode } from 'react';

import type { Type } from '../services';

import { TypeButton } from './TypeButton';

interface Props {
	readonly title: ReactNode;
	readonly types: Type[];
}

export function TypesCard({ title, types }: Props) {
	return (
		<div className="grid gap-2">
			<h3 className="font-medium">{title}</h3>

			<div className="grid grid-cols-4 gap-2 lg:grid-cols-6">
				{types.length === 0 ? (
					<p className="col-span-full text-sm text-zinc-600">None</p>
				) : (
					types.map(type => (
						<TypeButton key={type} className="border-0! font-normal!">
							{type}
						</TypeButton>
					))
				)}
			</div>
		</div>
	);
}
