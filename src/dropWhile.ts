// oxlint-disable-next-line no-unused-vars - jsdoc
import type { drop, dropLast, dropLastWhile } from "./";
import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class DropWhileIterator<T> extends Adapter<T, T> {
	readonly #predicate: (element: T) => boolean;
	#dropping = true;

	public constructor(iterable: Iterable<T>, predicate: (element: T) => boolean) {
		super(iterable);

		this.#predicate = predicate;
	}

	public override next(): IteratorResult<T, undefined> {
		while (this.advance()) {
			const element = this.current;

			if (!this.#dropping) {
				return { done: false, value: element };
			}

			let matches: boolean;

			try {
				matches = this.#predicate(element);
			} catch (error) {
				return this.fail(error);
			}

			if (!matches) {
				this.#dropping = false;
				return { done: false, value: element };
			}
		}

		return done();
	}
}

/**
 * Produces an iterator that yields the elements from the {@link iterable}
 * except those that satisfy the {@link predicate} from the start.
 *
 * @see {@link drop}
 * @see {@link dropLast}
 * @see {@link dropLastWhile}
 *
 * @example
 * ```ts
 * import { dropWhile } from "c8n";
 *
 * const numbers = [1, 2, 3, 4, 5];
 * const iter = dropWhile(numbers, (x) => x < 3);
 *
 * console.log(iter.toArray());
 * // => [3, 4, 5]
 * ```
 */
export function dropWhile<T>(
	iterable: Iterable<T>,
	predicate: (element: T) => boolean,
): DropWhileIterator<T> {
	return new DropWhileIterator(iterable, predicate);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("dropWhile", () => {
		const numbers = [1, 2, 3, 4, 5];
		const iter = dropWhile(numbers, (x) => x < 3);

		expect(iter.next().value).toBe(3);
		expect(iter.next().value).toBe(4);
		expect(iter.next().value).toBe(5);
		expect(iter.next().done).toBe(true);
	});

	it("dropWhile closes the source when the callback throws", () => {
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

		const iter = dropWhile(source(), () => {
			throw new Error("boom");
		});

		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});
}
