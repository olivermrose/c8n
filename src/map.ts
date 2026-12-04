import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class MapIterator<T, U> extends Adapter<T, U> {
	readonly #transform: (element: T) => U;

	public constructor(iterable: Iterable<T>, transform: (element: T) => U) {
		super(iterable);

		this.#transform = transform;
	}

	public override next(): IteratorResult<U, undefined> {
		if (!this.advance()) {
			return done();
		}

		try {
			return { done: false, value: this.#transform(this.current) };
		} catch (error) {
			return this.fail(error);
		}
	}
}

/**
 * Produces an iterator that yields the values returned by calling
 * {@link transform} on every element in the {@link iterable}.
 *
 * @example
 * ```ts
 * import { map } from "c8n";
 *
 * const iter = map([1, 2, 3], (x) => x * 2);
 *
 * console.log(iter.toArray());
 * // => [2, 4, 6]
 * ```
 */
export function map<T, U>(iterable: Iterable<T>, transform: (element: T) => U): MapIterator<T, U> {
	return new MapIterator(iterable, transform);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("map", () => {
		const iter = map([1, 2, 3], (x) => x * 2);

		expect(iter.next().value).toBe(2);
		expect(iter.next().value).toBe(4);
		expect(iter.next().value).toBe(6);
		expect(iter.next().done).toBe(true);
	});

	it("map closes the source when the callback throws", () => {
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

		const iter = map(source(), () => {
			throw new Error("boom");
		});

		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});
}
