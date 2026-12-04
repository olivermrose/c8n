// oxlint-disable-next-line no-unused-vars - jsdoc
import type { filter, reject } from "./";

export type Partition<T, U extends T = T> = [filter: U[], reject: T[]];

/**
 * Returns a pair of arrays where the first array contains the elements of the
 * {@link iterable} that satisfy the {@link predicate} and the second array
 * contains the elements that do not.
 *
 * The {@link iterable} is iterated once, so this works with one-shot iterators
 * such as generators.
 *
 * @see {@link filter}
 * @see {@link reject}
 *
 * @example
 * ```ts
 * import { partition } from "c8n";
 *
 * const numbers = [1, 2, 3, 4, 5];
 * const [even, odd] = partition(numbers, (x) => x % 2 === 0);
 *
 * console.log(even);
 * // => [2, 4]
 *
 * console.log(odd);
 * // => [1, 3, 5]
 * ```
 */
export function partition<T, U extends T>(
	iterable: Iterable<T>,
	predicate: (element: T) => element is U,
): Partition<T, U>;
/**
 * Returns a pair of arrays where the first array contains the elements of the
 * {@link iterable} that satisfy the {@link predicate} and the second array
 * contains the elements that do not.
 *
 * The {@link iterable} is iterated once, so this works with one-shot iterators
 * such as generators.
 *
 * @see {@link filter}
 * @see {@link reject}
 *
 * @example
 * ```ts
 * import { partition } from "c8n";
 *
 * const numbers = [1, 2, 3, 4, 5];
 * const [even, odd] = partition(numbers, (x) => x % 2 === 0);
 *
 * console.log(even);
 * // => [2, 4]
 *
 * console.log(odd);
 * // => [1, 3, 5]
 * ```
 */
export function partition<T>(
	iterable: Iterable<T>,
	predicate: (element: T) => boolean,
): Partition<T>;

export function partition<T>(
	iterable: Iterable<T>,
	predicate: (element: T) => boolean,
): Partition<T> {
	const pass: T[] = [];
	const fail: T[] = [];

	for (const element of iterable) {
		if (predicate(element)) {
			pass.push(element);
		} else {
			fail.push(element);
		}
	}

	return [pass, fail];
}

if (import.meta.vitest) {
	const { it, expect, expectTypeOf } = import.meta.vitest;

	it("partition", () => {
		const numbers = [1, 2, 3, 4, 5];
		const [even, odd] = partition(numbers, (x) => x % 2 === 0);

		expect(even).toEqual([2, 4]);
		expect(odd).toEqual([1, 3, 5]);
	});

	it("partition with generator", () => {
		function* numbers() {
			yield* [1, 2, 3, 4, 5];
		}

		const [even, odd] = partition(numbers(), (x) => x % 2 === 0);

		expect(even).toEqual([2, 4]);
		expect(odd).toEqual([1, 3, 5]);
	});

	it("partition with type guard", () => {
		const values = [1, "a", 2, "b"];
		const [strings, rest] = partition(values, (x): x is string => typeof x === "string");

		expect(strings).toEqual(["a", "b"]);
		expect(rest).toEqual([1, 2]);

		expectTypeOf(strings).toEqualTypeOf<string[]>();
	});
}
