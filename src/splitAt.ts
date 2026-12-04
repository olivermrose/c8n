// oxlint-disable-next-line no-unused-vars - jsdoc
import { drop, take, type span } from "./";
import { split } from "./internal/split";

export type SplitAt<T> = [take: IteratorObject<T, undefined>, drop: IteratorObject<T, undefined>];

/**
 * Returns a pair of iterators splitting the {@link iterable} at the given
 * {@link index}. The first iterator yields the elements before {@link index}
 * and the second yields the rest.
 *
 * This is equivalent to calling {@link take} and {@link drop} with the same
 * {@link index}, except that the {@link iterable} is read only once, so
 * one-shot iterators such as generators can be split.
 *
 * @throws {RangeError} Thrown if {@link index} is `NaN` or negative.
 *
 * @see {@link span}
 * @see {@link take}
 * @see {@link drop}
 *
 * @example
 * ```ts
 * import { splitAt } from "c8n";
 *
 * const [before, after] = splitAt([1, 2, 3, 4, 5], 2);
 *
 * console.log(before.toArray());
 * // => [1, 2]
 *
 * console.log(after.toArray());
 * // => [3, 4, 5]
 * ```
 */
export function splitAt<T>(iterable: Iterable<T>, index: number): SplitAt<T> {
	if (Number.isNaN(index) || index < 0) {
		throw new RangeError("'index' must be positive");
	}

	if (Array.isArray(iterable)) {
		return [take(iterable, index), drop(iterable, index)];
	}

	return split(iterable, Math.trunc(index));
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("splitAt", () => {
		const [before, after] = splitAt([1, 2, 3, 4, 5], 2);

		expect(before.toArray()).toEqual([1, 2]);
		expect(after.toArray()).toEqual([3, 4, 5]);
	});

	it("splitAt with a one-shot iterator", () => {
		const [before, after] = splitAt([1, 2, 3, 4, 5].values(), 2);

		expect(before.toArray()).toEqual([1, 2]);
		expect(after.toArray()).toEqual([3, 4, 5]);
	});

	it("splitAt with a one-shot iterator read after first", () => {
		const [before, after] = splitAt([1, 2, 3, 4, 5].values(), 2);

		expect(after.toArray()).toEqual([3, 4, 5]);
		expect(before.toArray()).toEqual([1, 2]);
	});

	it("splitAt does not read past the index for the first half", () => {
		let reads = 0;

		function* source() {
			for (let i = 0; i < 5; i++) {
				reads++;
				yield i;
			}
		}

		const [before] = splitAt(source(), 2);

		expect(before.toArray()).toEqual([0, 1]);
		expect(reads).toBe(2);
	});

	it("splitAt throws with an invalid index", () => {
		expect(() => splitAt([], -1)).toThrow("'index'");
		expect(() => splitAt([], Number.NaN)).toThrow("'index'");
	});
}
