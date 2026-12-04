// oxlint-disable-next-line no-unused-vars - jsdoc
import type { takeWhile } from "./";

/**
 * An iterator that can look at its next element without consuming it.
 */
export class Peekable<T> extends Iterator<T> {
	readonly #iterator: Iterator<T>;
	#peeked: IteratorResult<T, undefined> | undefined;

	public constructor(iterable: Iterable<T>) {
		super();

		this.#iterator = iterable[Symbol.iterator]();
	}

	public [Symbol.iterator](): this {
		return this;
	}

	/**
	 * Returns the next element and advances the iterator.
	 */
	public override next(): IteratorResult<T, undefined> {
		const result = this.peek();

		// A finished result stays cached so that the source is not called
		// again after it reports `done`.
		if (!result.done) {
			this.#peeked = undefined;
		}

		return result;
	}

	/**
	 * Returns the next element without advancing the iterator. Calling
	 * `peek` again before {@link next} returns the same result.
	 */
	public peek(): IteratorResult<T, undefined> {
		if (!this.#peeked) {
			const result = this.#iterator.next();
			this.#peeked = result.done ? finished() : result;
		}

		return this.#peeked;
	}

	/**
	 * Returns the next element and advances the iterator only if the element
	 * satisfies the {@link predicate}. Otherwise, the iterator is not advanced
	 * and a result with `done: true` is returned.
	 */
	public nextIf(predicate: (element: T) => boolean): IteratorResult<T, undefined> {
		const result = this.peek();

		if (result.done || !predicate(result.value)) {
			return finished();
		}

		return this.next();
	}

	/**
	 * Closes the iterator and the underlying iterator. This is called
	 * automatically when a `for...of` loop exits early.
	 */
	public return(): IteratorResult<T, undefined> {
		this.#peeked = finished();
		this.#iterator.return?.();

		return finished();
	}
}

function finished(): IteratorReturnResult<undefined> {
	return { done: true, value: undefined };
}

/**
 * Returns a {@link Peekable} iterator over the {@link iterable} that can look
 * at the next element without consuming it.
 *
 * Unlike {@link takeWhile}, {@link Peekable.nextIf} does not consume the
 * first element that fails the predicate, so it is still available to the
 * next call.
 *
 * @example
 * ```ts
 * import { peekable } from "c8n";
 *
 * const iter = peekable([1, 2, 3]);
 *
 * console.log(iter.peek());
 * // => { done: false, value: 1 }
 *
 * console.log(iter.next());
 * // => { done: false, value: 1 }
 *
 * console.log([...iter]);
 * // => [2, 3]
 * ```
 *
 * @example
 * Reading the number tokens from a string:
 *
 * ```ts
 * import { peekable } from "c8n";
 *
 * const isDigit = (char: string) => char >= "0" && char <= "9";
 * const chars = peekable("12+345");
 * const tokens = [];
 *
 * for (const char of chars) {
 * 	if (!isDigit(char)) {
 * 		tokens.push(char);
 * 		continue;
 * 	}
 *
 * 	let number = char;
 *
 * 	for (let next = chars.nextIf(isDigit); !next.done; next = chars.nextIf(isDigit)) {
 * 		number += next.value;
 * 	}
 *
 * 	tokens.push(number);
 * }
 *
 * console.log(tokens);
 * // => ["12", "+", "345"]
 * ```
 */
export function peekable<T>(iterable: Iterable<T>): Peekable<T> {
	return new Peekable(iterable);
}

if (import.meta.vitest) {
	const { it, expect, vi } = import.meta.vitest;

	it("peekable", () => {
		const iter = peekable([1, 2, 3]);

		expect(iter.peek()).toEqual({ done: false, value: 1 });
		expect(iter.peek()).toEqual({ done: false, value: 1 });
		expect(iter.next()).toEqual({ done: false, value: 1 });
		expect(iter.peek()).toEqual({ done: false, value: 2 });
		expect([...iter]).toEqual([2, 3]);
		expect(iter.peek()).toEqual({ done: true, value: undefined });
		expect(iter.next()).toEqual({ done: true, value: undefined });
	});

	it("peekable with nextIf", () => {
		const iter = peekable([1, 2, 10, 3]);

		expect(iter.nextIf((x) => x < 5)).toEqual({ done: false, value: 1 });
		expect(iter.nextIf((x) => x < 5)).toEqual({ done: false, value: 2 });
		expect(iter.nextIf((x) => x < 5)).toEqual({ done: true, value: undefined });
		expect(iter.next()).toEqual({ done: false, value: 10 });
		expect(iter.next()).toEqual({ done: false, value: 3 });
		expect(iter.nextIf(() => true)).toEqual({ done: true, value: undefined });
	});

	it("peekable tokenizer", () => {
		const isDigit = (char: string) => char >= "0" && char <= "9";
		const chars = peekable("12+345");
		const tokens = [];

		for (const char of chars) {
			if (!isDigit(char)) {
				tokens.push(char);
				continue;
			}

			let number = char;

			for (let next = chars.nextIf(isDigit); !next.done; next = chars.nextIf(isDigit)) {
				number += next.value;
			}

			tokens.push(number);
		}

		expect(tokens).toEqual(["12", "+", "345"]);
	});

	it("peekable does not call a finished source again", () => {
		const source = { next: vi.fn(() => ({ done: true, value: undefined }) as const) };
		const iter = peekable({ [Symbol.iterator]: () => source });

		iter.next();
		iter.peek();
		iter.next();

		expect(source.next).toHaveBeenCalledTimes(1);
	});

	it("peekable closes the source on early exit", () => {
		const cleanup = vi.fn();

		function* source() {
			try {
				yield 1;
				/* v8 ignore next */
				yield 2;
			} finally {
				cleanup();
			}
		}

		const iter = peekable(source());

		for (const _ of iter) {
			break;
		}

		expect(cleanup).toHaveBeenCalledOnce();
		expect(iter.next()).toEqual({ done: true, value: undefined });
	});
}
