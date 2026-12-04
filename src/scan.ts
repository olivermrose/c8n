// oxlint-disable-next-line no-unused-vars - jsdoc
import type { reduce } from "./";
import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class ScanIterator<T> extends Adapter<T, T> {
	readonly #operation: (accumulator: T, value: T) => T;

	#accumulator: T | undefined;
	#hasAccumulator: boolean;
	#started = false;

	public constructor(
		iterable: Iterable<T>,
		operation: (accumulator: T, value: T) => T,
		...initialValue: [initialValue?: T]
	) {
		super(iterable);

		this.#operation = operation;
		this.#hasAccumulator = initialValue.length > 0;
		this.#accumulator = initialValue[0];
	}

	public override next(): IteratorResult<T, undefined> {
		if (!this.#started) {
			this.#started = true;

			if (!this.#hasAccumulator) {
				if (!this.advance()) {
					return done();
				}

				this.#accumulator = this.current;
			}

			return { done: false, value: this.#accumulator as T };
		}

		if (!this.advance()) {
			return done();
		}

		try {
			this.#accumulator = this.#operation(this.#accumulator as T, this.current);
		} catch (error) {
			return this.fail(error);
		}

		return { done: false, value: this.#accumulator };
	}
}

/**
 * Produces an iterator that yields each intermediate accumulator value
 * produced by calling {@link operation} on every element in the
 * {@link iterable}. The initial accumulator value is the first element in the
 * {@link iterable}.
 *
 * Unlike {@link reduce}, which returns only the final accumulator, `scan`
 * yields every step. If the {@link iterable} is empty, nothing is yielded.
 *
 * @see {@link reduce}
 *
 * @example
 * ```ts
 * import { scan } from "c8n";
 *
 * const iter = scan([1, 2, 3, 4], (acc, val) => acc + val);
 *
 * console.log(iter.toArray());
 * // => [1, 3, 6, 10]
 * ```
 */
export function scan<T>(
	iterable: Iterable<T>,
	operation: (accumulator: T, value: T) => T,
): ScanIterator<T>;

/**
 * Produces an iterator that yields each intermediate accumulator value
 * produced by calling {@link operation} on every element in the
 * {@link iterable}. The {@link initialValue} is used as the initial accumulator
 * value and is yielded first.
 *
 * Unlike {@link reduce}, which returns only the final accumulator, `scan`
 * yields every step.
 *
 * @see {@link reduce}
 *
 * @example
 * ```ts
 * import { scan } from "c8n";
 *
 * const iter = scan([1, 2, 3], (acc, val) => acc + val, 10);
 *
 * console.log(iter.toArray());
 * // => [10, 11, 13, 16]
 * ```
 */
export function scan<T, U>(
	iterable: Iterable<T>,
	operation: (accumulator: U, value: T) => U,
	initialValue: U,
): ScanIterator<U>;
export function scan<T>(
	iterable: Iterable<T>,
	operation: (accumulator: T, value: T) => T,
	...initialValue: [initialValue?: T]
): ScanIterator<T> {
	return new ScanIterator(iterable, operation, ...initialValue);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("scan", () => {
		expect(scan([1, 2, 3, 4], (a, b) => a + b).toArray()).toEqual([1, 3, 6, 10]);
		expect(scan([1, 2, 3], (a, b) => a + b, 10).toArray()).toEqual([10, 11, 13, 16]);
	});

	it("scan with empty iterable", () => {
		expect(scan<any>([], (a, b) => a + b).next().done).toBe(true);
		expect(scan<any, number>([], (a, b) => a + b, 10).toArray()).toEqual([10]);
	});

	it("scan closes the source when the callback throws", () => {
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

		const iter = scan(
			source(),
			() => {
				throw new Error("boom");
			},
			0,
		);

		expect(iter.next().value).toBe(0);
		expect(() => iter.next()).toThrow("boom");
		expect(closed).toBe(true);
		expect(iter.next().done).toBe(true);
	});

	it("scan accepts undefined as the initial value", () => {
		const iter = scan(["a", "b"], (a: string | undefined, b) => `${a}${b}`, undefined);

		expect(iter.toArray()).toEqual([undefined, "undefineda", "undefinedab"]);
	});
}
