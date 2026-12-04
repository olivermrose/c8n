// oxlint-disable-next-line no-unused-vars - jsdoc
import { dropWhile, takeWhile, type splitAt, type partition } from "./";
import { split } from "./internal/split";

export type Span<T> = [
	takeWhile: IteratorObject<T, undefined>,
	dropWhile: IteratorObject<T, undefined>,
];

/**
 * Returns a pair of iterators splitting the {@link iterable} at the first
 * element that does not satisfy the {@link predicate}. The first iterator
 * yields the leading run of elements that satisfy the {@link predicate} and the
 * second yields the rest.
 *
 * This is equivalent to calling {@link takeWhile} and {@link dropWhile} with
 * the same {@link predicate}, except that the {@link iterable} is read only
 * once, so one-shot iterators such as generators can be split.
 *
 * @see {@link splitAt}
 * @see {@link partition}
 * @see {@link takeWhile}
 * @see {@link dropWhile}
 *
 * @example
 * ```ts
 * import { span } from "c8n";
 *
 * const [leading, rest] = span([1, 2, 3, 4, 1], (x) => x < 3);
 *
 * console.log(leading.toArray());
 * // => [1, 2]
 *
 * console.log(rest.toArray());
 * // => [3, 4, 1]
 * ```
 */
export function span<T>(iterable: Iterable<T>, predicate: (element: T) => boolean): Span<T> {
	if (Array.isArray(iterable)) {
		return [takeWhile(iterable, predicate), dropWhile(iterable, predicate)];
	}

	return split(iterable, Infinity, predicate);
}

if (import.meta.vitest) {
	const { it, expect, vi } = import.meta.vitest;

	it("span", () => {
		const [leading, rest] = span([1, 2, 3, 4, 1], (x) => x < 3);

		expect(leading.toArray()).toEqual([1, 2]);
		expect(rest.toArray()).toEqual([3, 4, 1]);
	});

	it("span with a one-shot iterator", () => {
		function* numbers() {
			yield* [1, 2, 3, 4, 1];
		}

		const [leading, rest] = span(numbers(), (x) => x < 3);

		expect(leading.toArray()).toEqual([1, 2]);
		expect(rest.toArray()).toEqual([3, 4, 1]);
	});

	it("span with a one-shot iterator read rest first", () => {
		const predicate = vi.fn((x: number) => x < 3);
		const [leading, rest] = span([1, 2, 3, 4, 1].values(), predicate);

		expect(rest.toArray()).toEqual([3, 4, 1]);
		expect(leading.toArray()).toEqual([1, 2]);
		expect(predicate).toHaveBeenCalledTimes(3);
	});

	it("span with a one-shot iterator read alternately", () => {
		const [leading, rest] = span([1, 2, 3, 4].values(), (x) => x < 3);

		expect(leading.next().value).toBe(1);
		expect(rest.next().value).toBe(3);
		expect(leading.next().value).toBe(2);
		expect(leading.next().done).toBe(true);
		expect(rest.next().value).toBe(4);
		expect(rest.next().done).toBe(true);
	});

	it("span closes the source when the predicate throws", () => {
		let closed = false;

		function* source() {
			try {
				yield 1;
				/* v8 ignore next */
				yield 2;
			} finally {
				closed = true;
			}
		}

		const [leading] = span(source(), () => {
			throw new Error("boom");
		});

		expect(() => leading.next()).toThrow("boom");
		expect(closed).toBe(true);
	});

	it("span with a one-shot iterator where every element matches", () => {
		const [leading, rest] = span([1, 2].values(), () => true);

		expect(rest.toArray()).toEqual([]);
		expect(leading.toArray()).toEqual([1, 2]);
	});
}
