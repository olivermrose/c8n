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
 * import { sumOf } from "c8n";
 *
 * const names = ["Alice", "Bob", "Charlie"];
 *
 * console.log(sumOf(names, (name) => name.length));
 * // => 15
 * ```
 */
export function sumOf<T>(iterable: Iterable<T>, selector: (element: T) => number): number {
	let result: number | bigint;

	const iterator = iterable[Symbol.iterator]();
	let next = iterator.next();

	if (next.done) return 0;

	result = selector(next.value);
	next = iterator.next();

	while (!next.done) {
		result += selector(next.value);
		next = iterator.next();
	}

	return result;
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("sumOf", () => {
		const names = ["Alice", "Bob", "Charlie"];

		expect(sumOf([], (x) => x)).toBe(0);
		expect(sumOf(names, (name) => name.length)).toBe(15);
		expect(sumOf([1, 2, 3], (x) => x * 2)).toBe(12);
		expect(sumOf([1, 2, 3].values(), (x) => x * 2)).toBe(12);
	});
}
