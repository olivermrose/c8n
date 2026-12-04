// oxlint-disable-next-line no-unused-vars - jsdoc
import type { sum } from "./";

/**
 * Returns the sum of the values returned by calling {@link selector} on every
 * element in the {@link iterable}.
 *
 * @see {@link sum}
 *
 * @example
 * ```ts
 * import { sumOf } from "c8n/bigint";
 *
 * console.log(sumOf([1n, 2n, 3n], (x) => x * 2n));
 * // => 12n
 * ```
 */
export function sumOf<T>(iterable: Iterable<T>, selector: (element: T) => bigint): bigint {
	let result = 0n;

	for (const element of iterable) {
		result += selector(element);
	}

	return result;
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("sumOf bigint", () => {
		const names = ["Alice", "Bob", "Charlie"];

		expect(sumOf([], (x) => x)).toBe(0n);
		expect(sumOf(names, (name) => BigInt(name.length))).toBe(15n);
		expect(sumOf([1n, 2n, 3n], (x) => x * 2n)).toBe(12n);
		expect(sumOf([1n, 2n, 3n].values(), (x) => x * 2n)).toBe(12n);
	});
}
