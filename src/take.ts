// oxlint-disable-next-line no-unused-vars - jsdoc
import type { takeWhile, takeLast, takeLastWhile } from "./";

/**
 * Produces a generator that yields the first {@link count} elements from the
 * {@link iterable}.
 *
 * @throws {RangeError} Thrown if {@link count} is `NaN` or negative.
 *
 * @see {@link takeWhile}
 * @see {@link takeLast}
 * @see {@link takeLastWhile}
 *
 * @example
 * ```ts
 * import { take } from "c8n";
 *
 * function* naturals() {
 * 	for (let i = 0; ; i++) yield i;
 * }
 *
 * const iter = take(naturals(), 5);
 *
 * console.log(iter.toArray());
 * // => [0, 1, 2, 3, 4]
 * ```
 */
export function* take<T>(iterable: Iterable<T>, count: number): Generator<T> {
	if (Number.isNaN(count) || count < 0) {
		throw new RangeError("'count' must be positive");
	}

	const limit = Math.trunc(count);

	if (limit === 0) {
		return;
	}

	let taken = 0;

	for (const element of iterable) {
		yield element;

		// Returning right after the last element, instead of at the start of the
		// next iteration, avoids pulling one element too many from the source.
		if (++taken >= limit) {
			return;
		}
	}
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("take", () => {
		function* naturals() {
			/* v8 ignore next */
			for (let i = 0; ; i++) yield i;
		}

		const iter = take(naturals(), 5);

		expect(iter.next().value).toBe(0);
		expect(iter.next().value).toBe(1);
		expect(iter.next().value).toBe(2);
		expect(iter.next().value).toBe(3);
		expect(iter.next().value).toBe(4);
		expect(iter.next().done).toBe(true);
	});

	it("take does not pull past the last element", () => {
		let pulled = 0;

		function* counted() {
			for (let i = 0; i < 10; i++) {
				pulled++;
				yield i;
			}
		}

		expect(take(counted(), 3).toArray()).toEqual([0, 1, 2]);
		expect(pulled).toBe(3);
	});

	it("take with edge counts", () => {
		expect(take([1, 2, 3], 0).toArray()).toEqual([]);
		expect(take([1, 2, 3], 1.9).toArray()).toEqual([1]);
		expect(take([1, 2], Infinity).toArray()).toEqual([1, 2]);
		expect(() => take([1], -1).next()).toThrow(RangeError);
		expect(() => take([1], Number.NaN).next()).toThrow(RangeError);
	});
}
