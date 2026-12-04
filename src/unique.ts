// oxlint-disable-next-line no-unused-vars - jsdoc
import type { uniqueBy } from "./";

/**
 * Produces a generator that yields the unique elements of the {@link iterable}.
 *
 * @see {@link uniqueBy}
 *
 * @example
 * ```ts
 * import { unique } from "c8n";
 *
 * const numbers = [1, 2, 3, 2, 4, 4, 5, 1];
 * const iter = unique(numbers);
 *
 * console.log(iter.toArray());
 * // => [1, 2, 3, 4, 5]
 * ```
 */
export function* unique<T>(iterable: Iterable<T>): Generator<T> {
	const seen = new Set<T>();

	let seenNegativeZero = false;

	for (const element of iterable) {
		if (Object.is(element, -0)) {
			if (!seenNegativeZero) {
				seenNegativeZero = true;
				yield element;
			}
		} else if (!seen.has(element)) {
			seen.add(element);
			yield element;
		}
	}
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("unique", () => {
		const numbers = [1, 2, 3, 2, 4, 4, 5, 1];
		const iter = unique(numbers);

		expect(iter.next().value).toBe(1);
		expect(iter.next().value).toBe(2);
		expect(iter.next().value).toBe(3);
		expect(iter.next().value).toBe(4);
		expect(iter.next().value).toBe(5);
		expect(iter.next().done).toBe(true);
	});

	it("unique with mixed types", () => {
		const a = {};
		const b = Object.create(null);
		const c = Symbol("");
		const d = () => {};

		const iter = unique([a, a, b, b, c, c, d, d, 0, -0, -0, 0, Number.NaN, Number.NaN, "1", 1]);

		expect(iter.toArray()).toEqual([a, b, c, d, 0, -0, Number.NaN, "1", 1]);
	});
}
