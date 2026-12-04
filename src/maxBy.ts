/**
 * Returns the largest element from the values returned by calling
 * {@link selector} on every element in the {@link iterable}. If the
 * {@link iterable} is empty, returns `undefined`.
 *
 * @example
 * ```ts
 * import { maxBy } from "c8n";
 *
 * const points = [
 * 	{ x: 1, y: 6 },
 * 	{ x: 3, y: 2 },
 * 	{ x: 5, y: 4 },
 * ];
 *
 * const max = maxBy(points, (pt) => pt.x + pt.y);
 *
 * console.log(max);
 * // => { x: 5, y: 4 }
 * ```
 */
export function maxBy<T>(
	iterable: Iterable<T>,
	selector: (element: T) => bigint | number,
): T | undefined {
	let max: T | undefined;
	let maxValue: bigint | number = 0;
	let found = false;

	for (const element of iterable) {
		const value = selector(element);

		if (!found || value > maxValue) {
			max = element;
			maxValue = value;
			found = true;
		}
	}

	return max;
}

if (import.meta.vitest) {
	const { it, expect, vi } = import.meta.vitest;

	it("maxBy with bigints", () => {
		const points = [
			{ x: 1n, y: 6n },
			{ x: 3n, y: 2n },
			{ x: 5n, y: 4n },
		];

		const max = maxBy(points, (pt) => pt.x + pt.y);

		expect(max).toEqual({ x: 5n, y: 4n });
		expect(maxBy([], () => 0n)).toBeUndefined();
	});

	it("maxBy with numbers", () => {
		const points = [
			{ x: 1, y: 6 },
			{ x: 3, y: 2 },
			{ x: 5, y: 4 },
		];

		const max = maxBy(points, (pt) => pt.x + pt.y);

		expect(max).toEqual({ x: 5, y: 4 });
		expect(maxBy([], () => 0)).toBeUndefined();
	});

	it("maxBy does not call the selector on an empty iterable", () => {
		const selector = vi.fn(() => 0);

		expect(maxBy([], selector)).toBeUndefined();
		expect(selector).not.toHaveBeenCalled();
	});
}
