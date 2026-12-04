import { productOf } from "./";

/**
 * Returns the product of the elements in the {@link iterable}.
 *
 * @see {@link productOf}
 *
 * @example
 * ```ts
 * import { product } from "c8n";
 *
 * console.log(product([2, 4, 6]));
 * // => 48
 * ```
 */
export function product(iterable: Iterable<number>): number {
	return productOf(iterable, (element) => element);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("product", () => {
		expect(product([])).toBe(1);
		expect(product([2, 4, 6])).toBe(48);
		expect(product([2, 4, 6].values())).toBe(48);
	});
}
