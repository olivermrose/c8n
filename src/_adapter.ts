/**
 * Returns the result that a finished iterator returns from `next`.
 */
export function done(): IteratorReturnResult<undefined> {
	return { done: true, value: undefined };
}

/**
 * The base class of the iterators that the lazy functions return. Subclasses
 * read the source one element at a time with {@link Adapter.advance}.
 *
 * The lazy functions use classes instead of generator functions because the
 * engine must resume a suspended generator for every element, which is much
 * slower than a call to `next` on a class.
 */
export abstract class Adapter<S, T> extends Iterator<T, undefined> {
	/**
	 * The source when it is an array. Arrays are read by index, which avoids
	 * the creation of an array iterator and one result object per element.
	 */
	protected array: readonly S[] | undefined;
	protected index = 0;

	/**
	 * The source before the first call to `next`. The source iterator is
	 * created on the first call, like a generator function does, so that
	 * creating the adapter has no side effects on the source.
	 */
	protected iterable: Iterable<S> | undefined;
	protected source: Iterator<S> | undefined;

	/**
	 * The element that the last successful call to {@link advance} read.
	 */
	protected current!: S;

	public constructor(iterable: Iterable<S>) {
		super();

		if (Array.isArray(iterable)) {
			this.array = iterable;
		} else {
			this.iterable = iterable;
		}
	}

	/**
	 * Reads the next element of the source into {@link current}. Returns
	 * `false` when the source has no more elements.
	 */
	protected advance(): boolean {
		const array = this.array;

		if (array !== undefined) {
			if (this.index < array.length) {
				this.current = array[this.index++];
				return true;
			}

			this.array = undefined;
			return false;
		}

		let source = this.source;

		if (source === undefined) {
			const iterable = this.iterable;

			if (iterable === undefined) {
				return false;
			}

			this.iterable = undefined;
			source = iterable[Symbol.iterator]();
			this.source = source;
		}

		const result = source.next();

		if (result.done) {
			this.source = undefined;
			return false;
		}

		this.current = result.value;
		return true;
	}

	/**
	 * Closes the source and rethrows the {@link error}. Subclasses call this
	 * when a callback throws, which matches a generator function: its
	 * `for...of` loop closes the source when the loop body throws.
	 */
	protected fail(error: unknown): never {
		this.return();
		throw error;
	}

	/**
	 * Stops the iteration and closes the source. This is called automatically
	 * when a `for...of` loop exits early.
	 */
	public override return(): IteratorReturnResult<undefined> {
		const source = this.source;

		this.array = undefined;
		this.iterable = undefined;
		this.source = undefined;

		source?.return?.();

		return done();
	}
}

if (import.meta.vitest) {
	const { it, expect, vi } = import.meta.vitest;

	class Identity<T> extends Adapter<T, T> {
		public override next(): IteratorResult<T, undefined> {
			if (!this.advance()) {
				return done();
			}

			return { done: false, value: this.current };
		}
	}

	class Throwing<T> extends Adapter<T, T> {
		public override next(): IteratorResult<T, undefined> {
			if (!this.advance()) {
				return done();
			}

			return this.fail(new Error("callback failed"));
		}
	}

	function tracked() {
		const events: string[] = [];

		function* source() {
			events.push("start");

			try {
				yield 1;
				yield 2;
			} finally {
				events.push("closed");
			}
		}

		return { events, source };
	}

	it("Adapter reads arrays and iterables", () => {
		expect(new Identity([1, 2, 3]).toArray()).toEqual([1, 2, 3]);
		expect(new Identity(new Set([1, 2, 3])).toArray()).toEqual([1, 2, 3]);
		expect(new Identity("ab").toArray()).toEqual(["a", "b"]);
	});

	it("Adapter stays done after the source is exhausted", () => {
		const iter = new Identity([1]);

		expect(iter.next()).toEqual({ done: false, value: 1 });
		expect(iter.next()).toEqual({ done: true, value: undefined });
		expect(iter.next()).toEqual({ done: true, value: undefined });
	});

	it("Adapter opens the source on the first call to next", () => {
		const { events, source } = tracked();
		const iterable = { [Symbol.iterator]: vi.fn(source) };
		const iter = new Identity(iterable);

		expect(iterable[Symbol.iterator]).not.toHaveBeenCalled();

		iter.next();

		expect(iterable[Symbol.iterator]).toHaveBeenCalledOnce();
		expect(events).toEqual(["start"]);
	});

	it("Adapter closes the source when a loop exits early", () => {
		const { events, source } = tracked();

		for (const _ of new Identity(source())) {
			break;
		}

		expect(events).toEqual(["start", "closed"]);
	});

	it("Adapter closes the source when a callback throws", () => {
		const { events, source } = tracked();
		const iter = new Throwing(source());

		expect(() => iter.next()).toThrow("callback failed");
		expect(events).toEqual(["start", "closed"]);
		expect(iter.next()).toEqual({ done: true, value: undefined });
	});

	it("Adapter does not open the source when closed before starting", () => {
		const iterable = { [Symbol.iterator]: vi.fn(() => [1][Symbol.iterator]()) };
		const iter = new Identity(iterable);

		iter.return();

		expect(iter.next()).toEqual({ done: true, value: undefined });
		expect(iterable[Symbol.iterator]).not.toHaveBeenCalled();
	});
}
