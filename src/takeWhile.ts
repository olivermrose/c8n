// oxlint-disable-next-line no-unused-vars - jsdoc
import type { take, takeLast, takeLastWhile } from "./";
import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class TakeWhileIterator<T> extends Adapter<T, T> {
	readonly #predicate: (element: T) => boolean;

	public constructor(iterable: Iterable<T>, predicate: (element: T) => boolean) {
		super(iterable);

		this.#predicate = predicate;
	}

	public override next(): IteratorResult<T, undefined> {
		if (!this.advance()) {
			return done();
		}

		const element = this.current;
		let matches: boolean;

		try {
			matches = this.#predicate(element);
		} catch (error) {
			return this.fail(error);
		}

		return matches ? { done: false, value: element } : this.return();
	}
}

/**
 * Produces an iterator that yields the first elements from the {@link iterable}
 * that satisfy the {@link predicate}.
 *
 * @see {@link take}
 * @see {@link takeLast}
 * @see {@link takeLastWhile}
 *
 * @example
 * ```ts
 * import { takeWhile } from "c8n";
 *
 * const numbers = [1, 2, 3, 4, 5];
 * const iter = takeWhile(numbers, (x) => x < 3);
 *
 * console.log(iter.toArray());
 * // => [1, 2]
 * ```
 */
export function takeWhile<T>(
	iterable: Iterable<T>,
	predicate: (element: T) => boolean,
): TakeWhileIterator<T> {
	return new TakeWhileIterator(iterable, predicate);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("takeWhile", () => {
		const numbers = [1, 2, 3, 4, 5];
		const iter = takeWhile(numbers, (x) => x < 3);

		expect(iter.next().value).toBe(1);
		expect(iter.next().value).toBe(2);
		expect(iter.next().done).toBe(true);

		expect(takeWhile([], () => true).toArray()).toEqual([]);
	});

	it("takeWhile closes the source when the callback throws", () => {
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

		const iter = takeWhile(source(), () => {
			throw new Error("boom");
		});

		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});
}
