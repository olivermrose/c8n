// oxlint-disable-next-line no-unused-vars - jsdoc
import { drop, type takeLast, type take, type takeWhile } from "./";

/**
 * Produces an iterator that yields the trailing elements of the
 * {@link iterable} that satisfy the {@link predicate}.
 *
 * @see {@link takeLast}
 * @see {@link take}
 * @see {@link takeWhile}
 *
 * @example
 * ```ts
 * import { takeLastWhile } from "c8n";
 *
 * const numbers = [1, 2, 3, 4, 5];
 * const iter = takeLastWhile(numbers, (x) => x > 3);
 *
 * console.log(iter.toArray());
 * // => [4, 5]
 * ```
 */
export function* takeLastWhile<T>(
	iterable: Iterable<T>,
	predicate: (element: T) => boolean,
): IteratorObject<T, undefined> {
	const array = Array.from(iterable);

	for (let i = array.length - 1; i >= 0; i--) {
		if (!predicate(array[i])) {
			yield* drop(array, i + 1);
			return;
		}
	}

	yield* array;
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("takeLastWhile", () => {
		const numbers = [1, 2, 3, 4, 5];
		const iter = takeLastWhile(numbers, (x) => x > 3);

		expect(iter.next().value).toBe(4);
		expect(iter.next().value).toBe(5);
		expect(iter.next().done).toBe(true);

		expect(takeLastWhile([], () => true).toArray()).toEqual([]);
	});

	it("takeLastWhile yields everything when every element matches", () => {
		expect(takeLastWhile([4, 5], (x) => x > 3).toArray()).toEqual([4, 5]);
	});
}
