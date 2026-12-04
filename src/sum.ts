// oxlint-disable-next-line no-unused-vars - jsdoc
import type { sumOf } from "./";

/**
 * Returns the sum of the elements in the {@link iterable}.
 *
 * @see {@link sumOf}
 *
 * @example
 * ```ts
 * import { sum } from "c8n";
 *
 * console.log(sum([1, 2, 3]));
 * // => 6
 * ```
 */
export function sum(iterable: Iterable<number>): number {
	let result = 0;

	for (const element of iterable) {
		result += element;
	}

	return result;
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("sum", () => {
		expect(sum([])).toBe(0);
		expect(sum([1, 2, 3])).toBe(6);
		expect(sum([1, 2, 3].values())).toBe(6);
	});
}
