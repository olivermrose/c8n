// The equality rules follow the proposal for Iterator.prototype.uniqueBy:
// https://github.com/tc39/proposal-iterator-unique

import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class UniqueByIterator<T> extends Adapter<T, T> {
	readonly #selector: (element: T) => unknown;
	readonly #seen = new Set<unknown>();

	// The proposal keeps -0 and +0 distinct, but a Set treats them as the
	// same value, so -0 is tracked separately.
	#seenNegativeZero = false;

	public constructor(iterable: Iterable<T>, selector: (element: T) => unknown) {
		super(iterable);

		this.#selector = selector;
	}

	public override next(): IteratorResult<T, undefined> {
		while (this.advance()) {
			const element = this.current;
			let value: unknown;

			try {
				value = this.#selector(element);
			} catch (error) {
				return this.fail(error);
			}

			if (Object.is(value, -0)) {
				if (!this.#seenNegativeZero) {
					this.#seenNegativeZero = true;

					return { done: false, value: element };
				}
			} else if (!this.#seen.has(value)) {
				this.#seen.add(value);

				return { done: false, value: element };
			}
		}

		return done();
	}
}

/**
 * Produces an iterator that yields the unique elements of the {@link iterable}
 * according to values returned by the {@link selector}.
 *
 * @see {@link unique}
 *
 * @example
 * ```ts
 * import { uniqueBy } from "c8n";
 *
 * const names = ["Alice", "Bob", "Charlie", "Kim", "Steve"];
 * const iter = uniqueBy(names, (name) => name.length);
 *
 * console.log(iter.toArray());
 * // => ["Alice", "Bob", "Charlie"]
 * ```
 */
export function uniqueBy<T>(
	iterable: Iterable<T>,
	selector: (element: T) => unknown,
): IteratorObject<T, undefined> {
	return new UniqueByIterator(iterable, selector);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("uniqueBy", () => {
		const names = ["Alice", "Bob", "Charlie", "Kim", "Steve"];
		const iter = uniqueBy(names, (name) => name.length);

		expect(iter.next().value).toBe("Alice");
		expect(iter.next().value).toBe("Bob");
		expect(iter.next().value).toBe("Charlie");
		expect(iter.next().done).toBe(true);
	});

	it("uniqueBy with mixed types", () => {
		const a = {};
		const b = Object.create(null);
		const c = Symbol("");
		const d = Symbol.for("uniqueBy");
		const e = Symbol.iterator;
		const f = () => {};
		const g = 0;
		const h = -0;
		const i = 1;

		const iter = uniqueBy([a, a, b, b, c, c, d, d, e, e, f, f, g, g, h, h, i, i], (x) => x);

		expect(iter.toArray()).toEqual([a, b, c, d, e, f, g, h, i]);
	});

	it("uniqueBy closes the source when the callback throws", () => {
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

		const iter = uniqueBy(source(), () => {
			throw new Error("boom");
		});

		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});
}
