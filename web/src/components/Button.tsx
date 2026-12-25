import classNames from 'classnames';
import type { HTMLAttributes } from 'react';

export type ButtonProps = HTMLAttributes<HTMLButtonElement>;

export function Button({ children, className, ...props }: Readonly<ButtonProps>) {
	return (
		<button
			type="button"
			className={classNames(
				'rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white shadow transition hover:shadow-lg hover:brightness-95',
				className,
			)}
			{...props}
		>
			{children}
		</button>
	);
}
