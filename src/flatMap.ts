import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class FlatMapIterator<T, U> extends Adapter<T, U> {
	readonly #transform: (element: T) => Iterable<U>;
	#inner: Iterator<U> | undefined;

	public constructor(iterable: Iterable<T>, transform: (element: T) => Iterable<U>) {
		super(iterable);

		this.#transform = transform;
	}

	public override next(): IteratorResult<U, undefined> {
		while (true) {
			const inner = this.#inner;

			if (inner !== undefined) {
				let result: IteratorResult<U>;

				try {
					result = inner.next();
				} catch (error) {
					this.#inner = undefined;
					return this.fail(error);
				}

				if (!result.done) {
					return { done: false, value: result.value };
				}

				this.#inner = undefined;
			}

			if (!this.advance()) {
				return done();
			}

			try {
				this.#inner = this.#transform(this.current)[Symbol.iterator]();
			} catch (error) {
				return this.fail(error);
			}
		}
	}

	public override return(): IteratorReturnResult<undefined> {
		const inner = this.#inner;

		this.#inner = undefined;
		inner?.return?.();

		return super.return();
	}
}

/**
 * Produces an iterator that yields the values returned by calling
 * {@link transform} on every element in the {@link iterable} and flattens any
 * nested iterables.
 *
 * @example
 * ```ts
 * import { flatMap } from "c8n";
 *
 * const words = ["foo", "bar", "baz"];
 *
 * const flattened = flatMap(words, (word) => word.split(""));
 * const joined = flattened.toArray().join("");
 *
 * console.log(joined);
 * // => "foobarbaz"
 * ```
 */
export function flatMap<T, U>(
	iterable: Iterable<T>,
	transform: (element: T) => Iterable<U>,
): FlatMapIterator<T, U> {
	return new FlatMapIterator(iterable, transform);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("flatMap", () => {
		const words = ["foo", "bar", "baz"];

		const flattened = flatMap(words, (word) => word.split(""));
		const joined = flattened.toArray().join("");

		expect(joined).toBe("foobarbaz");
	});

	it("flatMap closes the source when the callback throws", () => {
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

		const iter = flatMap(source(), () => {
			throw new Error("boom");
		});

		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});

	it("flatMap closes both iterators when a loop exits early", () => {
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

		for (const _ of flatMap(tracked("outer"), () => tracked("inner"))) {
			break;
		}

		expect(closed).toEqual(["inner", "outer"]);
	});

	it("flatMap closes the source when the inner iterator throws", () => {
		let closed = false;

		function* source() {
			try {
				yield 1;
			} finally {
				closed = true;
			}
		}

		const failing: Iterable<number> = {
			[Symbol.iterator]: () => ({
				next: () => {
					throw new Error("boom");
				},
			}),
		};

		const iter = flatMap(source(), () => failing);

		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
	});
}
