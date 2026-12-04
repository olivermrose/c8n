// oxlint-disable-next-line no-unused-vars - jsdoc
import type { chunkBy, sliceWhen } from "./";

/**
 * Produces an iterator that yields chunks from the {@link iterable} where every
 * pair of adjacent elements in a chunk satisfies the {@link predicate}. A new
 * chunk starts when the {@link predicate} returns `false`.
 *
 * This is the inverse of {@link sliceWhen}.
 *
 * @see {@link sliceWhen}
 * @see {@link chunkBy}
 *
 * @example
 * ```ts
 * import { chunkWhile } from "c8n";
 *
 * const numbers = [1, 2, 4, 9, 10, 11, 12, 15, 16, 19, 20, 21];
 * const iter = chunkWhile(numbers, (a, b) => a + 1 === b);
 *
 * for (const chunk of iter) {
 * 	console.log(chunk);
 * }
 *
 * // => [1, 2]
 * // => [4]
 * // => [9, 10, 11, 12]
 * // => [15, 16]
 * // => [19, 20, 21]
 * ```
 */
export function* chunkWhile<T>(
	iterable: Iterable<T>,
	predicate: (previous: T, next: T) => boolean,
): IteratorObject<T[], undefined> {
	let chunk: T[] = [];

	for (const element of iterable) {
		if (chunk.length > 0 && !predicate(chunk[chunk.length - 1], element)) {
			yield chunk;
			chunk = [];
		}

		chunk.push(element);
	}

	if (chunk.length > 0) {
		yield chunk;
	}
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("chunkWhile", () => {
		const numbers = [1, 2, 4, 9, 10, 11, 12, 15, 16, 19, 20, 21];
		const iter = chunkWhile(numbers, (a, b) => a + 1 === b);

		expect(iter.toArray()).toEqual([[1, 2], [4], [9, 10, 11, 12], [15, 16], [19, 20, 21]]);
	});

	it("chunkWhile with undefined elements", () => {
		const iter = chunkWhile([undefined, undefined, 1], (a, b) => a === b);

		expect(iter.toArray()).toEqual([[undefined, undefined], [1]]);
	});

	it("chunkWhile with empty", () => {
		expect(chunkWhile([], () => true).next().done).toBe(true);
	});
}
