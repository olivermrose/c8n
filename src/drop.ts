// oxlint-disable-next-line no-unused-vars - jsdoc
import type { dropWhile, dropLast, dropLastWhile } from "./";

/**
 * Produces a generator that yields the elements from the {@link iterable}
 * except the first {@link count} elements.
 *
 * @throws {RangeError} Thrown if {@link count} is `NaN` or negative.
 *
 * @see {@link dropWhile}
 * @see {@link dropLast}
 * @see {@link dropLastWhile}
 *
 * @example
 * ```ts
 * import { drop } from "c8n";
 *
 * function* naturals() {
 * 	for (let i = 0; ; i++) yield i;
 * }
 *
 * const iter = drop(naturals(), 5).take(5);
 *
 * console.log(iter.toArray());
 * // => [5, 6, 7, 8, 9]
 * ```
 */
export function* drop<T>(iterable: Iterable<T>, count: number): Generator<T> {
	if (Number.isNaN(count) || count < 0) {
		throw new RangeError("'count' must be positive");
	}

	const start = Math.trunc(count);

	if (Array.isArray(iterable)) {
		for (let i = start; i < iterable.length; i++) {
			yield iterable[i];
		}

		return;
	}

	let index = 0;

	for (const element of iterable) {
		if (index >= start) {
			yield element;
		} else {
			index++;
		}
	}
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("drop", () => {
		function* naturals() {
			/* v8 ignore next */
			for (let i = 0; ; i++) yield i;
		}

		const iter = drop(naturals(), 5).take(5);

		expect(iter.next().value).toBe(5);
		expect(iter.next().value).toBe(6);
		expect(iter.next().value).toBe(7);
		expect(iter.next().value).toBe(8);
		expect(iter.next().value).toBe(9);
		expect(iter.next().done).toBe(true);
	});

	it("drop with array", () => {
		expect(drop([1, 2, 3, 4], 2).toArray()).toEqual([3, 4]);
		expect(drop([1, 2, 3], 2.9).toArray()).toEqual([3]);
		expect(drop([1, 2], 5).toArray()).toEqual([]);
		expect(drop([1, 2], Infinity).toArray()).toEqual([]);
	});

	it("drop with set", () => {
		expect(drop(new Set([1, 2, 3, 4]), 2).toArray()).toEqual([3, 4]);
		expect(drop(new Set([1, 2]), 0).toArray()).toEqual([1, 2]);
	});

	it("drop with invalid count", () => {
		expect(() => drop([1], -1).next()).toThrow(RangeError);
		expect(() => drop([1], Number.NaN).next()).toThrow(RangeError);
	});
}
