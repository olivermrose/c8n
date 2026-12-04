// oxlint-disable-next-line no-unused-vars - jsdoc
import { type reduce, take } from "./";
import { done } from "./internal/util";

export class UnfoldIterator<T, S> extends Iterator<T, undefined> {
	readonly #producer: (state: S) => readonly [value: T, nextState: S] | null | undefined;

	#state: S;
	#finished = false;

	public constructor(
		seed: S,
		producer: (state: S) => readonly [value: T, nextState: S] | null | undefined,
	) {
		super();

		this.#state = seed;
		this.#producer = producer;
	}

	public override next(): IteratorResult<T, undefined> {
		if (this.#finished) {
			return done();
		}

		let step: readonly [value: T, nextState: S] | null | undefined;

		try {
			step = this.#producer(this.#state);
		} catch (error) {
			this.#finished = true;
			throw error;
		}

		if (!step) {
			this.#finished = true;
			return done();
		}

		this.#state = step[1];
		return { done: false, value: step[0] };
	}

	public override return(): IteratorReturnResult<undefined> {
		this.#finished = true;
		return done();
	}
}

/**
 * Produces an iterator that yields values built from the {@link seed}. The
 * {@link producer} is called with the current state and returns a
 * `[value, nextState]` tuple to yield `value` and continue with
 * `nextState`, or `null` or `undefined` to stop.
 *
 * This is the inverse of {@link reduce}: it builds a sequence from a single
 * value instead of reducing a sequence to a single value. The iterator is
 * lazy, so the {@link producer} can describe an infinite sequence.
 *
 * @see {@link reduce}
 *
 * @example
 * ```ts
 * import { unfold } from "c8n";
 *
 * const iter = unfold(5, (n) => (n > 0 ? [n, n - 1] : undefined));
 *
 * console.log(iter.toArray());
 * // => [5, 4, 3, 2, 1]
 * ```
 *
 * @example
 * An infinite Fibonacci sequence:
 *
 * ```ts
 * import { take, unfold } from "c8n";
 *
 * const fibonacci = unfold([0, 1], ([a, b]) => [a, [b, a + b]]);
 *
 * console.log(take(fibonacci, 10).toArray());
 * // => [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
 * ```
 */
export function unfold<T, S>(
	seed: S,
	producer: (state: S) => readonly [value: T, nextState: S] | null | undefined,
): UnfoldIterator<T, S> {
	return new UnfoldIterator(seed, producer);
}

if (import.meta.vitest) {
	const { it, expect, expectTypeOf } = import.meta.vitest;

	it("unfold", () => {
		const iter = unfold(5, (n) => (n > 0 ? [n, n - 1] : undefined));

		expect(iter.toArray()).toEqual([5, 4, 3, 2, 1]);
	});

	it("unfold with infinite", () => {
		const fibonacci = unfold([0, 1], ([a, b]) => [a, [b, a + b]]);

		expectTypeOf(fibonacci).toEqualTypeOf<UnfoldIterator<number, number[]>>();
		expect(take(fibonacci, 10).toArray()).toEqual([0, 1, 1, 2, 3, 5, 8, 13, 21, 34]);
	});

	it("unfold with immediate stop", () => {
		expect(unfold(0, () => null).next().done).toBe(true);
	});

	it("unfold stays done after the producer throws", () => {
		const iter = unfold(0, () => {
			throw new Error("boom");
		});

		expect(() => iter.next()).toThrow("boom");
		expect(iter.next().done).toBe(true);
	});

	it("unfold stays done after return", () => {
		const iter = unfold(0, (n) => [n, n + 1]);

		expect(iter.next().value).toBe(0);
		expect(iter.return?.()).toEqual({ done: true, value: undefined });
		expect(iter.next().done).toBe(true);
	});
}
