// oxlint-disable-next-line no-unused-vars - jsdoc
import type { dedupe, uniqueBy } from "./";
import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class DedupeByIterator<T> extends Adapter<T, T> {
	readonly #selector: (element: T) => unknown;

	#isFirst = true;
	#previousValue: unknown;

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

			const isDuplicate = !this.#isFirst && Object.is(value, this.#previousValue);

			this.#isFirst = false;
			this.#previousValue = value;

			if (!isDuplicate) {
				return { done: false, value: element };
			}
		}

		return done();
	}
}

/**
 * Produces an iterator that yields the elements of the {@link iterable},
 * skipping any element whose value returned by the {@link selector} is equal to
 * that of the element before it.
 *
 * Values are compared using {@link Object.is}. Unlike {@link uniqueBy}, only
 * consecutive duplicates are removed.
 *
 * @see {@link dedupe}
 * @see {@link uniqueBy}
 *
 * @example
 * ```ts
 * import { dedupeBy } from "c8n";
 *
 * const words = ["apple", "avocado", "banana", "blueberry", "apricot"];
 * const iter = dedupeBy(words, (word) => word[0]);
 *
 * console.log(iter.toArray());
 * // => ["apple", "banana", "apricot"]
 * ```
 */
export function dedupeBy<T>(
	iterable: Iterable<T>,
	selector: (element: T) => unknown,
): DedupeByIterator<T> {
	return new DedupeByIterator(iterable, selector);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("dedupeBy", () => {
		const words = ["apple", "avocado", "banana", "blueberry", "apricot"];
		const iter = dedupeBy(words, (word) => word[0]);

		expect(iter.toArray()).toEqual(["apple", "banana", "apricot"]);
	});

	it("dedupeBy with undefined first value", () => {
		const iter = dedupeBy([undefined, undefined, 1], (x) => x);

		expect(iter.toArray()).toEqual([undefined, 1]);
	});

	it("dedupeBy closes the source when the callback throws", () => {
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

		const iter = dedupeBy(source(), () => {
			throw new Error("boom");
		});

		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});
}
