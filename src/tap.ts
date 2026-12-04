// oxlint-disable-next-line no-unused-vars - jsdoc
import type { forEach } from "./";
import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class TapIterator<T> extends Adapter<T, T> {
	readonly #callback: (element: T) => void;

	public constructor(iterable: Iterable<T>, callback: (element: T) => void) {
		super(iterable);

		this.#callback = callback;
	}

	public override next(): IteratorResult<T, undefined> {
		if (!this.advance()) {
			return done();
		}

		const element = this.current;

		try {
			this.#callback(element);
		} catch (error) {
			return this.fail(error);
		}

		return { done: false, value: element };
	}
}

/**
 * Produces an iterator that yields the elements of the {@link iterable}
 * unchanged, calling {@link callback} on each one as it passes through.
 *
 * Useful for running a side effect, such as logging, in the middle of a lazy
 * pipeline without consuming it.
 *
 * @see {@link forEach}
 *
 * @example
 * ```ts
 * import { tap } from "c8n";
 *
 * const iter = tap([1, 2, 3], (x) => console.log(`saw ${x}`));
 *
 * console.log(iter.toArray());
 * // => saw 1
 * // => saw 2
 * // => saw 3
 * // => [1, 2, 3]
 * ```
 */
export function tap<T>(iterable: Iterable<T>, callback: (element: T) => void): TapIterator<T> {
	return new TapIterator(iterable, callback);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("tap", () => {
		const seen: number[] = [];
		const iter = tap([1, 2, 3], (x) => seen.push(x));

		expect(iter.toArray()).toEqual([1, 2, 3]);
		expect(seen).toEqual([1, 2, 3]);
	});

	it("tap is lazy", () => {
		const seen: number[] = [];
		const iter = tap([1, 2, 3], (x) => seen.push(x));

		iter.next();
		expect(seen).toEqual([1]);
	});

	it("tap closes the source when the callback throws", () => {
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

		const iter = tap(source(), () => {
			throw new Error("boom");
		});

		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});
}
