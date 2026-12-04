// oxlint-disable-next-line no-unused-vars - jsdoc
import type { zip, zipLongest } from "./";
import type { Rest } from "./_internal";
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
		let finished = 0;

		for (let i = 0; i < iterators.length; i++) {
			const result = iterators[i].next();

			if (result.done) {
				finished++;
			} else {
				tuple[i] = result.value;
			}
		}

		if (finished === iterators.length) {
			this.#iterators = undefined;
			return done();
		}

		if (finished > 0) {
			this.#iterators = undefined;
			throw new RangeError("'iterables' must all have the same length");
		}

		return { done: false, value: tuple as T };
	}

	public override return(): IteratorReturnResult<undefined> {
		const iterators = this.#iterators;

		this.#iterables = undefined;
		this.#iterators = undefined;

		if (iterators !== undefined) {
			for (const iterator of iterators) {
				iterator.return?.();
			}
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
}
