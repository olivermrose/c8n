/**
 * Returns the largest element in the {@link iterable} according to the
 * {@link comparator}, or `undefined` if the {@link iterable} is empty. When
 * several elements are the largest, the first of them is returned.
 *
 * The {@link comparator} follows the convention of {@link Array.sort}.
 *
 * @example
 * ```ts
 * import { maxWith } from "c8n";
 *
 * const names = ["Alice", "Bob", "Charlie"];
 * const max = maxWith(names, (a, b) => a.length - b.length);
 *
 * console.log(max);
 * // => "Charlie"
 * ```
 */
export function maxWith<T>(
	iterable: Iterable<T>,
	comparator: (a: T, b: T) => number,
): T | undefined {
	let max: T | undefined;
	let found = false;

	for (const element of iterable) {
		if (!found) {
			max = element;
			found = true;
		} else if (comparator(element, max as T) > 0) {
			max = element;
		}
	}

	return max;
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("maxWith", () => {
		const names = ["Alice", "Bob", "Charlie"];

		expect(maxWith(names, (a, b) => a.length - b.length)).toBe("Charlie");
		expect(maxWith([], () => 0)).toBeUndefined();
	});

	it("maxWith follows the sort comparator convention", () => {
		expect(maxWith([1, 3, 2], (a, b) => a - b)).toBe(3);
	});

	it("maxWith returns the first of equal elements", () => {
		expect(maxWith(["a", "bb", "cc"], (a, b) => a.length - b.length)).toBe("bb");
	});
}
