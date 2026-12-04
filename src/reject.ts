// oxlint-disable-next-line no-unused-vars - jsdoc
import type { filter } from "./";
import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class RejectIterator<T> extends Adapter<T, T> {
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

			if (!matches) {
				return { done: false, value: element };
			}
		}

		return done();
	}
}

/**
 * Produces an iterator that yields the elements that do not satisfy the
 * {@link predicate}. This is the inverse of {@link filter}.
 *
 * @see {@link filter}
 *
 * @example
 * ```ts
 * import { reject } from "c8n";
 *
 * const iter = reject([1, 2, 3, 4, 5], (x) => x % 2 === 0);
 *
 * console.log(iter.toArray());
 * // => [1, 3, 5]
 * ```
 */
export function reject<T>(
	iterable: Iterable<T>,
	predicate: (element: T) => boolean,
): RejectIterator<T> {
	return new RejectIterator(iterable, predicate);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("reject", () => {
		const iter = reject([1, 2, 3, 4, 5], (x) => x % 2 === 0);

		expect(iter.next().value).toBe(1);
		expect(iter.next().value).toBe(3);
		expect(iter.next().value).toBe(5);
		expect(iter.next().done).toBe(true);
	});

	it("reject closes the source when the callback throws", () => {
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

		const iter = reject(source(), () => {
			throw new Error("boom");
		});

		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});
}
