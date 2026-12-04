// oxlint-disable-next-line no-unused-vars - jsdoc
import type { chunkWhile, groupBy } from "./";

export type ChunkBy<T, K> = IteratorObject<[key: K, chunk: T[]], undefined>;

/**
 * Produces an iterator that yields `[key, chunk]` tuples where each chunk is a
 * run of consecutive elements from the {@link iterable} that have the same key
 * returned by the {@link keySelector}.
 *
 * Keys are compared using {@link Object.is}. Unlike {@link groupBy}, elements
 * with the same key that are not adjacent are put in separate chunks.
 *
 * @see {@link chunkWhile}
 * @see {@link groupBy}
 *
 * @example
 * ```ts
 * import { chunkBy } from "c8n";
 *
 * const numbers = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5];
 * const iter = chunkBy(numbers, (x) => x % 2 === 0);
 *
 * for (const [isEven, chunk] of iter) {
 * 	console.log(isEven, chunk);
 * }
 *
 * // => false [3, 1]
 * // => true [4]
 * // => false [1, 5, 9]
 * // => true [2, 6]
 * // => false [5, 3, 5]
 * ```
 */
export function* chunkBy<T, K>(
	iterable: Iterable<T>,
	keySelector: (element: T) => K,
): ChunkBy<T, K> {
	let key: K | undefined;
	let chunk: T[] = [];

	for (const element of iterable) {
		const elementKey = keySelector(element);

		if (chunk.length > 0 && !Object.is(elementKey, key)) {
			yield [key as K, chunk];
			chunk = [];
		}

		key = elementKey;
		chunk.push(element);
	}

	if (chunk.length > 0) {
		yield [key as K, chunk];
	}
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("chunkBy", () => {
		const numbers = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5];
		const iter = chunkBy(numbers, (x) => x % 2 === 0);

		expect(iter.toArray()).toEqual([
			[false, [3, 1]],
			[true, [4]],
			[false, [1, 5, 9]],
			[true, [2, 6]],
			[false, [5, 3, 5]],
		]);
	});

	it("chunkBy with undefined keys", () => {
		const iter = chunkBy([1, 2, 3], () => undefined);

		expect(iter.toArray()).toEqual([[undefined, [1, 2, 3]]]);
	});

	it("chunkBy with empty", () => {
		expect(chunkBy([], (x) => x).next().done).toBe(true);
	});
}
