import { stepBy } from "./";
import { done } from "./internal/util";

export class RangeIterator<T extends bigint | number> extends Iterator<T, undefined> {
	readonly #descending: boolean;
	readonly #end: T | undefined;

	#value: T;
	#finished = false;

	public constructor(start: T, end: T | undefined) {
		super();

		this.#end = end;
		this.#descending = end !== undefined && start > end;

		this.#value = start;
	}

	public override next(): IteratorResult<T, undefined> {
		const value = this.#value;
		const end = this.#end;

		if (
			this.#finished ||
			(end !== undefined && (this.#descending ? value <= end : value >= end))
		) {
			this.#finished = true;
			return done();
		}

		const step = typeof value === "bigint" ? 1n : 1;

		// @ts-expect-error - value and step are guaranteed to share the same
		// numeric type
		this.#value = this.#descending ? value - step : value + step;

		return { done: false, value };
	}

	public override return(): IteratorReturnResult<undefined> {
		this.#finished = true;

		return done();
	}
}

/**
 * Produces an iterator that yields values infinitely starting from
 * {@link start} by a step of `1n`. In other words, yields all values within
 * `start <= x < Infinity`.
 *
 * Use {@link stepBy} to specify a different step.
 *
 * @see {@link stepBy}
 *
 * @example
 * ```ts
 * import { range } from "c8n";
 *
 * const iter = range(1000n);
 *
 * console.log(iter.take(5).toArray());
 * // => [1000n, 1001n, 1002n, 1003n, 1004n]
 * ```
 */
export function range(start: bigint): RangeIterator<bigint>;

/**
 * Produces an iterator that yields the values from {@link start} up to but not
 * including {@link end} by a step of `1n`. In other words, yields all values
 * within `start <= x < end`.
 *
 * Supports decreasing ranges i.e. `start >= x > end`. Use {@link stepBy} to
 * specify a different step.
 *
 * @see {@link stepBy}
 *
 * @example
 * ```ts
 * import { range } from "c8n";
 *
 * const iter = range(0n, 5n);
 *
 * console.log(iter.toArray());
 * // => [0n, 1n, 2n, 3n, 4n]
 * ```
 *
 * @example
 * Creating a decreasing range:
 *
 * ```ts
 * import { range } from "c8n";
 *
 * const iter = range(5n, 0n);
 *
 * console.log(iter.toArray());
 * // => [5n, 4n, 3n, 2n, 1n]
 * ```
 */
export function range(start: bigint, end: bigint): RangeIterator<bigint>;

/**
 * Produces an iterator that yields values infinitely starting from
 * {@link start} by a step of `1`. In other words, yields all values within
 * `start <= x < Infinity`.
 *
 * Use {@link stepBy} to specify a different step.
 *
 * @see {@link stepBy}
 *
 * @example
 * ```ts
 * import { range } from "c8n";
 *
 * const iter = range(1000);
 *
 * console.log(iter.take(5).toArray());
 * // => [1000, 1001, 1002, 1003, 1004]
 * ```
 */
export function range(start: number): RangeIterator<number>;

/**
 * Produces an iterator that yields the values from {@link start} up to but not
 * including {@link end} by a step of `1`. In other words, yields all values
 * within `start <= x < end`.
 *
 * Supports decreasing ranges i.e. `start >= x > end`. Use {@link stepBy} to
 * specify a different step.
 *
 * @see {@link stepBy}
 *
 * @example
 * ```ts
 * import { range } from "c8n";
 *
 * const iter = range(0, 5);
 *
 * console.log(iter.toArray());
 * // => [0, 1, 2, 3, 4]
 * ```
 *
 * @example
 * Creating a decreasing range:
 *
 * ```ts
 * import { range } from "c8n";
 *
 * const iter = range(5, 0);
 *
 * console.log(iter.toArray());
 * // => [5, 4, 3, 2, 1]
 * ```
 */
export function range(start: number, end: number): RangeIterator<number>;
export function range<T extends bigint | number>(start: T, end?: T): RangeIterator<T> {
	return new RangeIterator(start, end);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("range", () => {
		expect(range(0n, 5n).toArray()).toEqual([0n, 1n, 2n, 3n, 4n]);
		expect(range(0, 5).toArray()).toEqual([0, 1, 2, 3, 4]);

		expect(range(5n, 0n).toArray()).toEqual([5n, 4n, 3n, 2n, 1n]);
		expect(range(5, 0).toArray()).toEqual([5, 4, 3, 2, 1]);

		expect(range(1000n).take(5).toArray()).toEqual([1000n, 1001n, 1002n, 1003n, 1004n]);
		expect(range(1000).take(5).toArray()).toEqual([1000, 1001, 1002, 1003, 1004]);

		expect(stepBy(range(0, 10), 2).toArray()).toEqual([0, 2, 4, 6, 8]);
	});

	it("range with an end of zero", () => {
		expect(range(-3, 0).toArray()).toEqual([-3, -2, -1]);
		expect(range(3, 0).toArray()).toEqual([3, 2, 1]);
		expect(range(-3n, 0n).toArray()).toEqual([-3n, -2n, -1n]);
		expect(range(3n, 0n).toArray()).toEqual([3n, 2n, 1n]);
		expect(range(2, 2).toArray()).toEqual([]);
	});

	it("range stays done after return", () => {
		const iter = range(0);

		expect(iter.next().value).toBe(0);
		expect(iter.return?.()).toEqual({ done: true, value: undefined });
		expect(iter.next().done).toBe(true);
	});
}
