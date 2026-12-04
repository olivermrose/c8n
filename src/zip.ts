// oxlint-disable-next-line no-unused-vars - jsdoc
import type { unzip, zipLongest, zipStrict } from "./";
import { closeIterators, type Rest } from "./_internal";
import { done } from "./_adapter";

export class ZipIterator<T extends unknown[]> extends Iterator<T, undefined> {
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

			// The shortest iterable decides the length, so the others are closed
			// rather than left suspended.
			if (result.done) {
				this.#iterators = undefined;
				closeIterators(iterators, i);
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
 * If the {@link iterables} have different lengths, the shortest iterable is
 * used to determine the length of each pair.
 *
 * @see {@link zipLongest}
 * @see {@link zipStrict}
 * @see {@link unzip}
 *
 * @example
 * ```ts
 * import { zip } from "c8n";
 *
 * const iter = zip([1, 2, 3], ["a", "b", "c", "d"]);
 *
 * for (const element of iter) {
 * 	console.log(element);
 * }
 *
 * // => [1, "a"]
 * // => [2, "b"]
 * // => [3, "c"]
 * ```
 *
 * @example
 * Converting an infinite generator to a finite one:
 *
 * ```ts
 * import { zip } from "c8n";
 *
 * function* naturals() {
 * 	for (let i = 0; ; i++) yield i;
 * }
 *
 * const iter = zip(naturals(), "hello");
 *
 * for (const element of iter) {
 * 	console.log(element);
 * }
 *
 * // => [0, "h"]
 * // => [1, "e"]
 * // => [2, "l"]
 * // => [3, "l"]
 * // => [4, "o"]
 * ```
 */
export function zip<T extends unknown[]>(...iterables: Rest<T>): ZipIterator<T> {
	return new ZipIterator<T>(iterables);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("zip", () => {
		const iter = zip([1, 2, 3], ["a", "b", "c", "d"]);

		expect(iter.next().value).toEqual([1, "a"]);
		expect(iter.next().value).toEqual([2, "b"]);
		expect(iter.next().value).toEqual([3, "c"]);
		expect(iter.next().done).toBe(true);
	});

	it("zip with infinite", () => {
		function* naturals() {
			/* v8 ignore next */
			for (let i = 0; ; i++) yield i;
		}

		const iter = zip(naturals(), "hello");

		expect(iter.next().value).toEqual([0, "h"]);
		expect(iter.next().value).toEqual([1, "e"]);
		expect(iter.next().value).toEqual([2, "l"]);
		expect(iter.next().value).toEqual([3, "l"]);
		expect(iter.next().value).toEqual([4, "o"]);
		expect(iter.next().done).toBe(true);
	});

	it("zip closes every source when a loop exits early", () => {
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

		const iter = zip(tracked("a"), tracked("b"));

		for (const _ of iter) {
			break;
		}

		expect(closed).toEqual(["a", "b"]);
		expect(iter.next().done).toBe(true);
	});

	it("zip stays done after it finishes", () => {
		const iter = zip([1], [2]);

		iter.toArray();

		expect(iter.next().done).toBe(true);
	});

	it("zip closes the longer iterables when the shortest finishes", () => {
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

		const iter = zip(tracked(closed, "long", 5), tracked(closed, "short", 1));

		expect(iter.toArray()).toEqual([[0, 0]]);
		expect(closed).toEqual(["short", "long"]);
	});

	it("zip closes the other iterables when one throws", () => {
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

		expect(() => zip(tracked(closed, "a", 5), failing).next()).toThrow("boom");
		expect(closed).toEqual(["a"]);
	});
}
