// oxlint-disable-next-line no-unused-vars - jsdoc
import type { filterMap, find } from "./";

/**
 * Returns the first truthy value returned by calling {@link transform} on the
 * elements of the {@link iterable}, or `undefined` if no call returns a truthy
 * value. This can be used in place of calling {@link find} and then
 * {@link transform} on the result.
 *
 * Iteration stops at the first truthy value, so {@link transform} is not
 * called on the remaining elements.
 *
 * @see {@link find}
 * @see {@link filterMap}
 *
 * @example
 * ```ts
 * import { findMap } from "c8n";
 *
 * const strings = ["one", "two", "3", "four", "5"];
 *
 * console.log(findMap(strings, (str) => parseInt(str)));
 * // => 3
 *
 * console.log(findMap(strings, (str) => str.match(/^f(.+)/)?.[1]));
 * // => "our"
 * ```
 */
export function findMap<T, U>(
	iterable: Iterable<T>,
	transform: (element: T) => U | null | undefined,
): U | undefined {
	for (const element of iterable) {
		const value = transform(element);
		if (value) return value;
	}
}

/* eslint-disable unicorn/prefer-number-properties */
if (import.meta.vitest) {
	const { it, expect, vi } = import.meta.vitest;

	it("findMap", () => {
		const strings = ["one", "two", "3", "four", "5"];

		expect(findMap(strings, (str) => parseInt(str))).toBe(3);
		expect(findMap(strings, (str) => str.match(/^f(.+)/)?.[1])).toBe("our");
		expect(findMap(strings, () => null)).toBeUndefined();
	});

	it("findMap stops at the first match", () => {
		const transform = vi.fn((x: number) => (x > 1 ? x * 10 : undefined));

		expect(findMap([1, 2, 3, 4], transform)).toBe(20);
		expect(transform).toHaveBeenCalledTimes(2);
	});
}
