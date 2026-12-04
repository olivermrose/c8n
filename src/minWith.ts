/**
 * Returns the smallest element in the {@link iterable} according to the
 * {@link comparator}, or `undefined` if the {@link iterable} is empty. When
 * several elements are the smallest, the first of them is returned.
 *
 * The {@link comparator} follows the convention of {@link Array.sort}.
 *
 * @example
 * ```ts
 * import { minWith } from "c8n";
 *
 * const names = ["Alice", "Bob", "Charlie"];
 * const min = minWith(names, (a, b) => a.length - b.length);
 *
 * console.log(min);
 * // => "Bob"
 * ```
 */
export function minWith<T>(
	iterable: Iterable<T>,
	comparator: (a: T, b: T) => number,
): T | undefined {
	let min: T | undefined;
	let found = false;

	for (const element of iterable) {
		if (!found) {
			min = element;
			found = true;
		} else if (comparator(element, min as T) < 0) {
			min = element;
		}
	}

	return min;
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("minWith", () => {
		const names = ["Alice", "Bob", "Charlie"];

		expect(minWith(names, (a, b) => a.length - b.length)).toBe("Bob");
		expect(minWith([], () => 0)).toBeUndefined();
	});

	it("minWith follows the sort comparator convention", () => {
		expect(minWith([3, 1, 2], (a, b) => a - b)).toBe(1);
	});

	it("minWith returns the first of equal elements", () => {
		expect(minWith(["bb", "a", "c"], (a, b) => a.length - b.length)).toBe("a");
	});
}
