// oxlint-disable-next-line no-unused-vars - jsdoc
import type { dedupe, uniqueBy } from "./";

/**
 * Produces a generator that yields the elements of the {@link iterable},
 * skipping any element whose value returned by the {@link selector} is equal to
 * that of the element before it.
 *
 * Values are compared using {@link Object.is}. Unlike {@link uniqueBy}, only
 * consecutive duplicates are removed.
 *
 * @see {@link dedupe}
 * @see {@link uniqueBy}
 *
 * @example
 * ```ts
 * import { dedupeBy } from "c8n";
 *
 * const words = ["apple", "avocado", "banana", "blueberry", "apricot"];
 * const iter = dedupeBy(words, (word) => word[0]);
 *
 * console.log(iter.toArray());
 * // => ["apple", "banana", "apricot"]
 * ```
 */
export function* dedupeBy<T>(
	iterable: Iterable<T>,
	selector: (element: T) => unknown,
): Generator<T> {
	let isFirst = true;
	let previousValue: unknown;

	for (const element of iterable) {
		const value = selector(element);

		if (isFirst || !Object.is(value, previousValue)) yield element;

		isFirst = false;
		previousValue = value;
	}
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("dedupeBy", () => {
		const words = ["apple", "avocado", "banana", "blueberry", "apricot"];
		const iter = dedupeBy(words, (word) => word[0]);

		expect(iter.toArray()).toEqual(["apple", "banana", "apricot"]);
	});

	it("dedupeBy with undefined first value", () => {
		const iter = dedupeBy([undefined, undefined, 1], (x) => x);

		expect(iter.toArray()).toEqual([undefined, 1]);
	});
}
