// oxlint-disable-next-line no-unused-vars - jsdoc
import type { reject } from "./";
import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class FilterIterator<T> extends Adapter<T, T> {
	readonly #predicate: (element: T) => boolean;

	public constructor(iterable: Iterable<T>, predicate: (element: T) => boolean) {
		super(iterable);

		this.#predicate = predicate;
	}

	public override next(): IteratorResult<T, undefined> {
		while (this.advance()) {
			const element = this.current;
			let matches: boolean;

			try {
				matches = this.#predicate(element);
			} catch (error) {
				return this.fail(error);
			}

			if (matches) {
				return { done: false, value: element };
			}
		}

		return done();
	}
}

/**
 * Produces an iterator that yields the elements that satisfy the
 * {@link predicate}. This is the inverse of {@link reject}.
 *
 * @see {@link reject}
 *
 * @example
 * ```ts
 * import { filter } from "c8n";
 *
 * const numbers = [1, 2, 3, 4, 5];
 * const iter = filter(numbers, (x) => x % 2 === 0);
 *
 * console.log(iter.toArray());
 * // => [2, 4]
 * ```
 */
export function filter<T, U extends T>(
	iterable: Iterable<T>,
	predicate: (element: T) => element is U,
): FilterIterator<U>;

/**
 * Produces an iterator that yields the elements that satisfy the
 * {@link predicate}. This is the inverse of {@link reject}.
 *
 * @see {@link reject}
 *
 * @example
 * ```ts
 * import { filter } from "c8n";
 *
 * const numbers = [1, 2, 3, 4, 5];
 * const iter = filter(numbers, (x) => x % 2 === 0);
 *
 * console.log(iter.toArray());
 * // => [2, 4]
 * ```
 */
export function filter<T>(
	iterable: Iterable<T>,
	predicate: (element: T) => boolean,
): FilterIterator<T>;
export function filter<T>(
	iterable: Iterable<T>,
	predicate: (element: T) => boolean,
): FilterIterator<T> {
	return new FilterIterator(iterable, predicate);
}

if (import.meta.vitest) {
	const { it, expect, expectTypeOf } = import.meta.vitest;

	it("filter", () => {
		const numbers = [1, 2, 3, 4, 5];
		const iter = filter(numbers, (x) => x % 2 === 0);

		expect(iter.next().value).toBe(2);
		expect(iter.next().value).toBe(4);
		expect(iter.next().done).toBe(true);
	});

	it("filter closes the source when the callback throws", () => {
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

		const iter = filter(source(), () => {
			throw new Error("boom");
		});

		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});

	it("filter narrows with a type guard", () => {
		const iter = filter([1, "a", 2, "b"], (x): x is string => typeof x === "string");

		expectTypeOf(iter).toEqualTypeOf<FilterIterator<string>>();
		expect(iter.toArray()).toEqual(["a", "b"]);
	});
}
