import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class WithIndexIterator<T> extends Adapter<T, [element: T, index: number]> {
	#count = 0;

	public override next(): IteratorResult<[element: T, index: number], undefined> {
		if (!this.advance()) {
			return done();
		}

		return { done: false, value: [this.current, this.#count++] };
	}
}

/**
 * Produces an iterator that yields a pair of the element and its index in the
 * {@link iterable}.
 *
 * @example
 * ```ts
 * import { withIndex } from "c8n";
 *
 * const pairs = withIndex("abc");
 *
 * for (const pair of pairs) {
 * 	console.log(pair);
 * }
 *
 * // => ["a", 0]
 * // => ["b", 1]
 * // => ["c", 2]
 * ```
 */
export function withIndex<T>(iterable: Iterable<T>): WithIndexIterator<T> {
	return new WithIndexIterator(iterable);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("withIndex", () => {
		const iter = withIndex("abc");

		expect(iter.next().value).toEqual(["a", 0]);
		expect(iter.next().value).toEqual(["b", 1]);
		expect(iter.next().value).toEqual(["c", 2]);
		expect(iter.next().done).toBe(true);
	});
}
