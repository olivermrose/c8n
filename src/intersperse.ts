import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class IntersperseIterator<T> extends Adapter<T, T> {
	readonly #separator: T;

	#started = false;
	#hasPending = false;

	public constructor(iterable: Iterable<T>, separator: T) {
		super(iterable);

		this.#separator = separator;
	}

	public override next(): IteratorResult<T, undefined> {
		// The element read before the last separator is still in `current`.
		if (this.#hasPending) {
			this.#hasPending = false;

			return { done: false, value: this.current };
		}

		if (!this.advance()) {
			return done();
		}

		if (!this.#started) {
			this.#started = true;

			return { done: false, value: this.current };
		}

		this.#hasPending = true;

		return { done: false, value: this.#separator };
	}
}

/**
 * Produces an iterator that yields the elements of the {@link iterable} with a
 * {@link separator} between adjacent elements.
 *
 * @example
 * ```ts
 * import { intersperse } from "c8n";
 *
 * const iter = intersperse([1, 2, 3], 42);
 *
 * console.log(iter.toArray());
 * // => [1, 42, 2, 42, 3]
 * ```
 */
export function intersperse<T>(iterable: Iterable<T>, separator: T): IntersperseIterator<T> {
	return new IntersperseIterator(iterable, separator);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("intersperse", () => {
		const iter = intersperse([1, 2, 3], 42);

		expect(iter.next().value).toEqual(1);
		expect(iter.next().value).toEqual(42);
		expect(iter.next().value).toEqual(2);
		expect(iter.next().value).toEqual(42);
		expect(iter.next().value).toEqual(3);
		expect(iter.next().done).toBe(true);
	});
}
