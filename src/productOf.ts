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
 * import { productOf } from "c8n";
 *
 * const names = ["Alice", "Bob", "Charlie"];
 *
 * console.log(productOf(names, (name) => name.length));
 * // => 105
 * ```
 */
export function productOf<T>(iterable: Iterable<T>, selector: (element: T) => number): number {
	let result: number | bigint;

	const iterator = iterable[Symbol.iterator]();
	let next = iterator.next();

	if (next.done) return 0;

	result = selector(next.value);
	next = iterator.next();

	while (!next.done) {
		result *= selector(next.value);
		next = iterator.next();
	}

	return result;
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("productOf", () => {
		const names = ["Alice", "Bob", "Charlie"];

		expect(productOf([], (x) => x)).toBe(0);
		expect(productOf(names, (name) => name.length)).toBe(105);
		expect(productOf([1, 2, 3], (x) => x * 2)).toBe(48);
		expect(productOf([1, 2, 3].values(), (x) => x * 2)).toBe(48);
	});
}
