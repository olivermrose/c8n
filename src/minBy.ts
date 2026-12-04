/**
 * Returns the smallest element from the values returned by calling
 * {@link selector} on every element in the {@link iterable}. If the
 * {@link iterable} is empty, returns `undefined`.
 *
 * @example
 * ```ts
 * import { minBy } from "c8n";
 *
 * const points = [
 * 	{ x: 1, y: 6 },
 * 	{ x: 3, y: 2 },
 * 	{ x: 5, y: 4 },
 * ];
 *
 * const min = minBy(points, (pt) => pt.x + pt.y);
 *
 * console.log(min);
 * // => { x: 3, y: 2 }
 * ```
 */
export function minBy<T>(
	iterable: Iterable<T>,
	selector: (element: T) => bigint | number,
): T | undefined {
	let min: T | undefined;
	let minValue: bigint | number = 0;
	let found = false;

	for (const element of iterable) {
		const value = selector(element);

		if (!found || value < minValue) {
			min = element;
			minValue = value;
			found = true;
		}
	}

	return min;
}

if (import.meta.vitest) {
	const { it, expect, vi } = import.meta.vitest;

	it("minBy with bigints", () => {
		const points = [
			{ x: 1n, y: 6n },
			{ x: 3n, y: 2n },
			{ x: 5n, y: 4n },
		];

		const min = minBy(points, (pt) => pt.x + pt.y);

		expect(min).toEqual({ x: 3n, y: 2n });
		expect(minBy([], () => 0)).toBeUndefined();
	});

	it("minBy with numbers", () => {
		const points = [
			{ x: 1, y: 6 },
			{ x: 3, y: 2 },
			{ x: 5, y: 4 },
		];

		const min = minBy(points, (pt) => pt.x + pt.y);

		expect(min).toEqual({ x: 3, y: 2 });
		expect(minBy([], () => 0)).toBeUndefined();
	});

	it("minBy does not call the selector on an empty iterable", () => {
		const selector = vi.fn(() => 0);

		expect(minBy([], selector)).toBeUndefined();
		expect(selector).not.toHaveBeenCalled();
	});
}
