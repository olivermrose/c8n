// oxlint-disable-next-line no-unused-vars - jsdoc
import type { dedupeBy, runLengthEncode, unique } from "./";

/**
 * Produces a generator that yields the elements of the {@link iterable},
 * skipping any element that is equal to the element before it.
 *
 * Elements are compared using {@link Object.is}, so consecutive `NaN`s are
 * treated as duplicates and `-0` is distinct from `+0`. Unlike {@link unique},
 * only consecutive duplicates are removed.
 *
 * @see {@link dedupeBy}
 * @see {@link unique}
 * @see {@link runLengthEncode}
 *
 * @example
 * ```ts
 * import { dedupe } from "c8n";
 *
 * const numbers = [1, 1, 2, 3, 3, 3, 1, 1];
 * const iter = dedupe(numbers);
 *
 * console.log(iter.toArray());
 * // => [1, 2, 3, 1]
 * ```
 */
export function* dedupe<T>(iterable: Iterable<T>): Generator<T> {
	let isFirst = true;
	let previous: T | undefined;

	for (const element of iterable) {
		if (isFirst || !Object.is(element, previous)) {
			yield element;
		}

		isFirst = false;
		previous = element;
	}
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("dedupe", () => {
		const numbers = [1, 1, 2, 3, 3, 3, 1, 1];

		expect(dedupe(numbers).toArray()).toEqual([1, 2, 3, 1]);
	});

	it("dedupe with special numbers", () => {
		const iter = dedupe([Number.NaN, Number.NaN, 0, -0, -0]);

		expect(iter.toArray()).toEqual([Number.NaN, 0, -0]);
	});

	it("dedupe with undefined first element", () => {
		expect(dedupe([undefined, undefined, 1]).toArray()).toEqual([undefined, 1]);
	});

	it("dedupe with empty", () => {
		expect(dedupe([]).next().done).toBe(true);
	});
}
