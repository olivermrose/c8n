/**
 * Defers inference of an array type so that multiple arrays of different types
 * can be passed to rest parameters.
 *
 * @example
 * ```ts
 * declare function f<T>(...args: Iterable<T>[]): void;
 *
 * f([1, 2, 3], ["a"]);
 * //             ^-- Argument of type 'string[]' is not assignable ...
 *
 * declare function g<T extends unknown[]>(...args: Rest<T>): void;
 *
 * g([1, 2, 3], ["a"]);
 * // No error
 * ```
 */
export type Rest<T extends unknown[]> = { [K in keyof T]: Iterable<T[K]> };

/**
 * Closes the {@link iterators} from {@link start} onwards, except the one at
 * {@link skip}, which has already finished or thrown and so must not be
 * closed.
 */
export function closeIterators(
	iterators: readonly (Iterator<unknown> | undefined)[],
	skip = -1,
	start = 0,
): void {
	for (let i = start; i < iterators.length; i++) {
		if (i !== skip) {
			iterators[i]?.return?.();
		}
	}
}

/**
 * Returns the result that a finished iterator returns from `next`.
 */
export function done(): IteratorReturnResult<undefined> {
	return { done: true, value: undefined };
}
