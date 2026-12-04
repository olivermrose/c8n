import type { Rest } from "./_internal";
import { done } from "./_adapter";

export class ConcatIterator<T> extends Iterator<T, undefined> {
	readonly #iterables: Iterable<T>[];

	#position = 0;
	#source: Iterator<T> | undefined;

	public constructor(iterables: Iterable<T>[]) {
		super();

		this.#iterables = iterables;
	}

	public override next(): IteratorResult<T, undefined> {
		while (true) {
			let source = this.#source;

			if (source === undefined) {
				if (this.#position >= this.#iterables.length) {
					return done();
				}

				source = this.#iterables[this.#position++][Symbol.iterator]();
				this.#source = source;
			}

			const result = source.next();

			if (!result.done) {
				return { done: false, value: result.value };
			}

			this.#source = undefined;
		}
	}

	public override return(): IteratorReturnResult<undefined> {
		const source = this.#source;

		this.#source = undefined;
		this.#position = this.#iterables.length;
		source?.return?.();

		return done();
	}
}

/**
 * Produces an iterator that yields all elements from the {@link iterables} in
 * the order that they were provided.
 *
 * @example
 * ```ts
 * import { concat } from "c8n";
 *
 * const iter = concat([1, 2], "ab", new Set([true, false]));
 *
 * console.log(iter.toArray());
 * // => [1, 2, "a", "b", true, false]
 * ```
 */
export function concat<T extends unknown[]>(...iterables: Rest<T>): ConcatIterator<T[number]> {
	return new ConcatIterator(iterables as Iterable<T[number]>[]);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("concat", () => {
		const iter = concat([1, 2], "ab", new Set([true, false]));

		expect(iter.next().value).toBe(1);
		expect(iter.next().value).toBe(2);
		expect(iter.next().value).toBe("a");
		expect(iter.next().value).toBe("b");
		expect(iter.next().value).toBe(true);
		expect(iter.next().value).toBe(false);
		expect(iter.next().done).toBe(true);
	});

	it("concat closes the current iterable when a loop exits early", () => {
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

		const iter = concat([0], source());

		for (const element of iter) {
			if (element === 1) break;
		}

		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});
}
