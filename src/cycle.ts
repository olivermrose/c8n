import { done } from "./internal/util";

export class CycleIterator<T> extends Iterator<T, undefined> {
	readonly #iterable: Iterable<T>;

	#remaining: number;
	#source: Iterator<T> | undefined;
	#yieldedThisRound = false;

	public constructor(iterable: Iterable<T>, count: number) {
		super();

		this.#iterable = iterable;
		this.#remaining = count;
	}

	public override next(): IteratorResult<T, undefined> {
		while (true) {
			let source = this.#source;

			if (source === undefined) {
				if (this.#remaining <= 0) {
					return done();
				}

				this.#remaining--;
				this.#yieldedThisRound = false;

				source = this.#iterable[Symbol.iterator]();
				this.#source = source;
			}

			const result = source.next();

			if (!result.done) {
				this.#yieldedThisRound = true;

				return { done: false, value: result.value };
			}

			this.#source = undefined;

			// An empty round means every later round is empty too, such as for
			// an empty iterable or a generator that is already exhausted, so
			// stop instead of looping forever.
			if (!this.#yieldedThisRound) {
				this.#remaining = 0;
				return done();
			}
		}
	}

	public override return(): IteratorReturnResult<undefined> {
		const source = this.#source;

		this.#source = undefined;
		this.#remaining = 0;
		source?.return?.();

		return done();
	}
}

/**
 * Produces an iterator that yields the elements of the {@link iterable}
 * until it has done so {@link count} amount times.
 *
 * @example
 * ```ts
 * import { cycle } from "c8n";
 *
 * const iter = cycle([1, 2, 3], 3);
 *
 * console.log(iter.toArray());
 * // => [1, 2, 3, 1, 2, 3, 1, 2, 3]
 * ```
 */
export function cycle<T>(iterable: Iterable<T>, count = Infinity): CycleIterator<T> {
	return new CycleIterator(iterable, count);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("cycle", () => {
		expect(cycle([1, 2, 3, 4], 3).toArray()).toEqual([1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4]);
	});

	it("cycle stops when a round is empty", () => {
		function* once() {
			yield 1;
			yield 2;
		}

		expect(cycle([]).toArray()).toEqual([]);
		expect(cycle(once()).toArray()).toEqual([1, 2]);
	});

	it("cycle closes the source when a loop exits early", () => {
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

		const iter = cycle(source());

		for (const _ of iter) {
			break;
		}

		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});
}
