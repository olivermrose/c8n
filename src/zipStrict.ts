// oxlint-disable-next-line no-unused-vars - jsdoc
import type { zip, zipLongest } from "./";
import { closeIterators, type Rest } from "./_internal";
import { done } from "./_adapter";

export class ZipStrictIterator<T extends unknown[]> extends Iterator<T, undefined> {
	#iterables: Iterable<unknown>[] | undefined;
	#iterators: Iterator<unknown>[] | undefined;

	public constructor(iterables: Iterable<unknown>[]) {
		super();

		this.#iterables = iterables;
	}

	public override next(): IteratorResult<T, undefined> {
		let iterators = this.#iterators;

		if (iterators === undefined) {
			const iterables = this.#iterables;

			if (iterables === undefined) {
				return done();
			}

			this.#iterables = undefined;
			iterators = iterables.map((iterable) => iterable[Symbol.iterator]());
			this.#iterators = iterators;
		}

		// oxlint-disable-next-line unicorn/no-new-array
		const tuple = new Array(iterators.length);

		for (let i = 0; i < iterators.length; i++) {
			const iterator = iterators[i];
			let result: IteratorResult<unknown>;

			try {
				result = iterator.next();
			} catch (error) {
				this.#iterators = undefined;
				closeIterators(iterators, i);
				throw error;
			}

			if (result.done) {
				this.#iterators = undefined;

				// Earlier iterators already yielded an element this round, so
				// they are longer.
				if (i > 0) {
					closeIterators(iterators, i);
					throw new RangeError("'iterables' must all have the same length");
				}

				for (let j = 1; j < iterators.length; j++) {
					let other: IteratorResult<unknown>;

					try {
						other = iterators[j].next();
					} catch (error) {
						closeIterators(iterators, j, j);
						throw error;
					}

					if (!other.done) {
						closeIterators(iterators, -1, j);
						throw new RangeError("'iterables' must all have the same length");
					}
				}

				return done();
			}

			tuple[i] = result.value;
		}

		return { done: false, value: tuple as T };
	}

	public override return(): IteratorReturnResult<undefined> {
		const iterators = this.#iterators;

		this.#iterables = undefined;
		this.#iterators = undefined;

		if (iterators !== undefined) {
			closeIterators(iterators);
		}

		return done();
	}
}

/**
 * Produces an iterator that yields pairs of corresponding elements from the
 * {@link iterables}.
 *
 * @throws {RangeError} Thrown if any {@link iterables} have different lengths at the point of yielding.
 *
 * @see {@link zip}
 * @see {@link zipLongest}
 *
 * @example
 * ```ts
 * import { zipStrict } from "c8n";
 *
 * const iter = zipStrict([1, 2, 3], ["a", "b", "c", "d"]);
 *
 * for (const element of iter) {
 * 	console.log(element);
 * }
 *
 * // => [1, "a"]
 * // => [2, "b"]
 * // => [3, "c"]
 * // => RangeError: 'iterables' must all have the same length
 * ```
 */
export function zipStrict<T extends unknown[]>(...iterables: Rest<T>): ZipStrictIterator<T> {
	return new ZipStrictIterator(iterables);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("zipExact", () => {
		const iter = zipStrict([1, 2, 3], ["a", "b", "c"]);

		expect(iter.next().value).toEqual([1, "a"]);
		expect(iter.next().value).toEqual([2, "b"]);
		expect(iter.next().value).toEqual([3, "c"]);
		expect(iter.next().done).toBe(true);
	});

	it("zipExact throws with different lengths", () => {
		const iter = zipStrict([1, 2, 3], ["a", "b", "c", "d"]);

		expect(iter.next().value).toEqual([1, "a"]);
		expect(iter.next().value).toEqual([2, "b"]);
		expect(iter.next().value).toEqual([3, "c"]);
		expect(() => iter.next()).toThrow("'iterables'");
	});

	it("zipStrict closes every source when a loop exits early", () => {
		const closed: string[] = [];

		function* tracked(name: string) {
			try {
				yield 1;
				/* v8 ignore next */
				yield 2;
			} finally {
				closed.push(name);
			}
		}

		const iter = zipStrict(tracked("a"), tracked("b"));

		for (const _ of iter) {
			break;
		}

		expect(closed).toEqual(["a", "b"]);
		expect(iter.next().done).toBe(true);
	});

	it("zipStrict stays done after it finishes", () => {
		const iter = zipStrict([1], [2]);

		iter.toArray();

		expect(iter.next().done).toBe(true);
	});

	it("zipStrict closes the longer iterables on a length mismatch", () => {
		const closed: string[] = [];

		function tracked(closed: string[], name: string, length: number) {
			return (function* () {
				try {
					for (let i = 0; i < length; i++) yield i;
				} finally {
					closed.push(name);
				}
			})();
		}

		expect(() =>
			zipStrict(tracked(closed, "long", 5), tracked(closed, "short", 1)).toArray(),
		).toThrow("same length");
		expect(closed).toEqual(["short", "long"]);

		closed.length = 0;

		expect(() =>
			zipStrict(tracked(closed, "short", 1), tracked(closed, "long", 5)).toArray(),
		).toThrow("same length");
		expect(closed).toEqual(["short", "long"]);
	});

	it("zipStrict closes the other iterables when one throws", () => {
		const closed: string[] = [];

		function tracked(closed: string[], name: string, length: number) {
			return (function* () {
				try {
					for (let i = 0; i < length; i++) yield i;
				} finally {
					closed.push(name);
				}
			})();
		}

		const failing: Iterable<number> = {
			[Symbol.iterator]: () => ({
				next: () => {
					throw new Error("boom");
				},
			}),
		};

		expect(() => zipStrict(tracked(closed, "a", 5), failing).next()).toThrow("boom");
		expect(closed).toEqual(["a"]);

		closed.length = 0;

		const spied: Iterable<number> = {
			[Symbol.iterator]: () => ({
				next: () => ({ done: false, value: 1 }),
				return: () => {
					closed.push("b");
					return { done: true, value: undefined };
				},
			}),
		};

		expect(() => zipStrict([], failing, spied).next()).toThrow("boom");
		expect(closed).toEqual(["b"]);
	});
}
