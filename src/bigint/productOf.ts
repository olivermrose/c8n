// oxlint-disable-next-line no-unused-vars - jsdoc
import type { product } from "./";

/**
 * Returns the product of the values returned by calling {@link selector} on
 * every element in the {@link iterable}.
 *
 * @see {@link product}
 *
 * @example
 * ```ts
 * import { productOf } from "c8n/bigint";
 *
 * console.log(productOf([1n, 2n, 3n], (x) => x * 2n));
 * // => 48n;
 * ```
 */
export function productOf<T>(iterable: Iterable<T>, selector: (element: T) => bigint): bigint {
	let result = 1n;

	for (const element of iterable) {
		result *= selector(element);
	}

	return result;
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("productOf bigint", () => {
		const names = ["Alice", "Bob", "Charlie"];

		expect(productOf([], (x) => x)).toBe(1n);
		expect(productOf(names, (name) => BigInt(name.length))).toBe(105n);
		expect(productOf([1n, 2n, 3n], (x) => x * 2n)).toBe(48n);
		expect(productOf([1n, 2n, 3n].values(), (x) => x * 2n)).toBe(48n);
	});
}
