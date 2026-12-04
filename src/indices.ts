import { Adapter } from "./internal/adapter";
import { done } from "./internal/util";

export class IndicesIterator extends Adapter<unknown, number> {
	#count = 0;

	public override next(): IteratorResult<number, undefined> {
		if (!this.advance()) {
			return done();
		}

		return { done: false, value: this.#count++ };
	}
}

/**
 * Produces an iterator that yields the indices of the {@link iterable}.
 *
 * @example
 * ```ts
 * import { indices } from "c8n";
 *
 * const iter = indices("ABCDE");
 *
 * console.log(iter.toArray());
 * // => [0, 1, 2, 3, 4]
 * ```
 */
export function indices(iterable: Iterable<unknown>): IndicesIterator {
	return new IndicesIterator(iterable);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("indices", () => {
		const iter = indices("ABCDE");

		expect(iter.next().value).toBe(0);
		expect(iter.next().value).toBe(1);
		expect(iter.next().value).toBe(2);
		expect(iter.next().value).toBe(3);
		expect(iter.next().value).toBe(4);
		expect(iter.next().done).toBe(true);
	});
}
