// oxlint-disable-next-line no-unused-vars - jsdoc
import { type reduce, take } from "./";

/**
 * Produces a generator that yields values built from the {@link seed}. The
 * {@link producer} is called with the current state and returns a
 * `[value, nextState]` tuple to yield `value` and continue with
 * `nextState`, or `null` or `undefined` to stop.
 *
 * This is the inverse of {@link reduce}: it builds a sequence from a single
 * value instead of reducing a sequence to a single value. The generator is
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
export function* unfold<T, S>(
	seed: S,
	producer: (state: S) => readonly [value: T, nextState: S] | null | undefined,
): Generator<T> {
	for (let step = producer(seed); step; step = producer(step[1])) {
		yield step[0];
	}
}

if (import.meta.vitest) {
	const { it, expect, expectTypeOf } = import.meta.vitest;

	it("unfold", () => {
		const iter = unfold(5, (n) => (n > 0 ? [n, n - 1] : undefined));

		expect(iter.toArray()).toEqual([5, 4, 3, 2, 1]);
	});

	it("unfold with infinite", () => {
		const fibonacci = unfold([0, 1], ([a, b]) => [a, [b, a + b]]);

		expectTypeOf(fibonacci).toEqualTypeOf<Generator<number>>();
		expect(take(fibonacci, 10).toArray()).toEqual([0, 1, 1, 2, 3, 5, 8, 13, 21, 34]);
	});

	it("unfold with immediate stop", () => {
		expect(unfold(0, () => null).next().done).toBe(true);
	});
}
