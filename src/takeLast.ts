// oxlint-disable-next-line no-unused-vars - jsdoc
import type { take, takeWhile, takeLastWhile } from "./";

/**
 * Produces an iterator that yields the last elements {@link count} elements
 * from the {@link iterable}.
 *
 * @throws {RangeError} Thrown if {@link count} is `NaN` or negative.
 *
 * @see {@link takeLastWhile}
 * @see {@link take}
 * @see {@link takeWhile}
 *
 * @example
 * ```ts
 * import { takeLast } from "c8n";
 *
 * const numbers = [1, 2, 3, 4, 5];
 * const iter = takeLast(numbers, 2);
 *
 * console.log(iter.toArray());
 * // => [4, 5]
 * ```
 */
export function* takeLast<T>(iterable: Iterable<T>, count: number): IteratorObject<T, undefined> {
	if (Number.isNaN(count) || count < 0) {
		throw new RangeError("'count' must be positive");
	}

	const array = Array.isArray(iterable) ? iterable : Array.from(iterable);

	for (let i = Math.max(array.length - Math.trunc(count), 0); i < array.length; i++) {
		yield array[i];
	}
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("takeLast", () => {
		const numbers = [1, 2, 3, 4, 5];
		const iter = takeLast(numbers, 2);

		expect(iter.toArray()).toEqual([4, 5]);
	});

	it("takeLast clamps count to length", () => {
		expect(takeLast([1, 2, 3], 10).toArray()).toEqual([1, 2, 3]);
	});

	it("takeLast with a non-array iterable", () => {
		expect(takeLast(new Set([1, 2, 3, 4, 5]), 2).toArray()).toEqual([4, 5]);
	});

	it("takeLast throws with negative count", () => {
		expect(() => takeLast([], -1).toArray()).toThrow("'count'");
	});

	it("takeLast truncates a fractional count", () => {
		expect(takeLast([1, 2, 3], 1.5).toArray()).toEqual([3]);
	});

	it("takeLast throws with NaN count", () => {
		expect(() => takeLast([], Number.NaN).toArray()).toThrow("'count'");
	});
}
