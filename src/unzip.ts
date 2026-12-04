// oxlint-disable-next-line no-unused-vars - jsdoc
import type { zip } from "./";

export type Unzip<T extends unknown[]> = { [K in keyof T]: T[K][] };

/**
 * Returns an array of arrays where the array at index `i` contains the element
 * at index `i` of every tuple in the {@link iterable}. This is the inverse of
 * {@link zip}.
 *
 * The number of arrays is equal to the length of the first tuple. Shorter
 * tuples fill the missing positions with `undefined` and longer tuples have
 * their extra elements ignored. If the {@link iterable} is empty, an empty
 * array is returned.
 *
 * @see {@link zip}
 *
 * @example
 * ```ts
 * import { unzip } from "c8n";
 *
 * const pairs = [[1, "a"], [2, "b"], [3, "c"]] as const;
 * const [numbers, letters] = unzip(pairs);
 *
 * console.log(numbers);
 * // => [1, 2, 3]
 *
 * console.log(letters);
 * // => ["a", "b", "c"]
 * ```
 *
 * @example
 * Splitting a Map into its keys and values:
 *
 * ```ts
 * import { unzip } from "c8n";
 *
 * const ages = new Map([["Alice", 30], ["Bob", 25]]);
 * const [names, years] = unzip(ages);
 *
 * console.log(names);
 * // => ["Alice", "Bob"]
 *
 * console.log(years);
 * // => [30, 25]
 * ```
 */
export function unzip<T extends unknown[]>(iterable: Iterable<readonly [...T]>): Unzip<T> {
	const iterator = iterable[Symbol.iterator]();
	const first = iterator.next();

	if (first.done) {
		return [] as unknown as Unzip<T>;
	}

	const result = first.value.map((element) => [element]);

	for (let next = iterator.next(); !next.done; next = iterator.next()) {
		for (let i = 0; i < result.length; i++) {
			result[i].push(next.value[i]);
		}
	}

	return result as Unzip<T>;
}

if (import.meta.vitest) {
	const { it, expect, expectTypeOf } = import.meta.vitest;

	it("unzip", () => {
		const [numbers, letters] = unzip([
			[1, "a"],
			[2, "b"],
			[3, "c"],
		]);

		expect(numbers).toEqual([1, 2, 3]);
		expect(letters).toEqual(["a", "b", "c"]);

		expectTypeOf(numbers).toEqualTypeOf<number[]>();
		expectTypeOf(letters).toEqualTypeOf<string[]>();
	});

	it("unzip with map", () => {
		const [names, years] = unzip(
			new Map([
				["Alice", 30],
				["Bob", 25],
			]),
		);

		expect(names).toEqual(["Alice", "Bob"]);
		expect(years).toEqual([30, 25]);
	});

	it("unzip with uneven tuples", () => {
		const tuples: [number, number?, number?][] = [[1, 2], [3], [4, 5, 6]];

		expect(unzip(tuples)).toEqual([
			[1, 3, 4],
			[2, undefined, 5],
		]);
	});

	it("unzip with empty", () => {
		expect(unzip([])).toEqual([]);
	});
}
