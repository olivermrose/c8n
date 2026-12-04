// oxlint-disable-next-line no-unused-vars - jsdoc
import { filter, map, type findMap } from "./";
import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class FilterMapIterator<T, U> extends Adapter<T, U> {
	readonly #transform: (element: T) => U | null | undefined;

	public constructor(iterable: Iterable<T>, transform: (element: T) => U | null | undefined) {
		super(iterable);

		this.#transform = transform;
	}

	public override next(): IteratorResult<U, undefined> {
		while (this.advance()) {
			let value: U | null | undefined;

			try {
				value = this.#transform(this.current);
			} catch (error) {
				return this.fail(error);
			}

			if (value) {
				return { done: false, value };
			}
		}

		return done();
	}
}

/**
 * Produces an iterator that yields the truthy values returned by calling
 * {@link transform} on every element in the {@link iterable}. This can be used
 * in place of calling {@link filter} and {@link map} separately.
 *
 * @see {@link filter}
 * @see {@link map}
 * @see {@link findMap}
 *
 * @example
 * ```ts
 * import { filterMap } from "c8n";
 *
 * const strings = ["1", "two", "NaN", "four", "5"];
 * const iter = filterMap(strings, (str) => parseInt(str));
 *
 * console.log(iter.toArray());
 * // => [1, 5]
 * ```
 *
 * @example
 * The same example using `filter` and `map`:
 *
 * ```ts
 * import { filter, map } from "c8n";
 *
 * const strings = ["1", "two", "NaN", "four", "5"];
 * const iter = map(
 * 	filter(strings, (str) => !isNaN(parseInt(str))),
 * 	(str) => parseInt(str)
 * );
 *
 * console.log(iter.toArray());
 * // => [1, 5]
 * ```
 */
export function filterMap<T, U>(
	iterable: Iterable<T>,
	transform: (element: T) => U | null | undefined,
): FilterMapIterator<T, U> {
	return new FilterMapIterator(iterable, transform);
}

/* eslint-disable unicorn/prefer-number-properties */
if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("filterMap", () => {
		const strings = ["1", "two", "NaN", "four", "5"];
		const iter1 = filterMap(strings, (str) => parseInt(str));
		const iter2 = map(
			filter(strings, (str) => !isNaN(parseInt(str))),
			(str) => parseInt(str),
		);

		expect(iter1.toArray()).toEqual([1, 5]);
		expect(iter2.toArray()).toEqual([1, 5]);
	});

	it("filterMap closes the source when the callback throws", () => {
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

		const iter = filterMap(source(), () => {
			throw new Error("boom");
		});

		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});
}
