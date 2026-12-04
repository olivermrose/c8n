// oxlint-disable-next-line no-unused-vars - jsdoc
import type { combinations, permutations } from "./";
import type { Rest } from "./internal/util";

/**
 * Produces an iterator that yields the Cartesian product of the
 * {@link iterables}.
 *
 * @see {@link combinations}
 * @see {@link permutations}
 *
 * @example
 * ```ts
 * import { crossJoin } from "c8n";
 *
 * const iter = crossJoin([1, 2], "ab");
 *
 * for (const product of iter) {
 * 	console.log(product);
 * }
 *
 * // => [1, "a"]
 * // => [1, "b"]
 * // => [2, "a"]
 * // => [2, "b"]
 * ```
 */
export function* crossJoin<T extends unknown[]>(
	...iterables: Rest<T>
): IteratorObject<T, undefined> {
	if (iterables.length === 0) return;

	// Every iterable after the first is read once per combination of the ones
	// before it, so they're read into arrays up front to support one-shot
	// iterators. An empty one means there are no combinations at all.
	const pools: Iterable<unknown>[] = [iterables[0]];

	for (let i = 1; i < iterables.length; i++) {
		const pool = Array.from(iterables[i]);
		if (pool.length === 0) return;

		pools.push(pool);
	}

	function* product(current: unknown[], i = 0): Generator<T> {
		if (i === pools.length) {
			yield current as T;
			return;
		}

		for (const value of pools[i]) {
			yield* product([...current, value], i + 1);
		}
	}

	yield* product([]);
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("crossJoin", () => {
		const product = crossJoin([1, 2], "ab");

		expect(product.next().value).toEqual([1, "a"]);
		expect(product.next().value).toEqual([1, "b"]);
		expect(product.next().value).toEqual([2, "a"]);
		expect(product.next().value).toEqual([2, "b"]);
		expect(product.next().done).toBe(true);

		expect(crossJoin().next().done).toBe(true);
	});

	it("crossJoin with one-shot iterables", () => {
		const product = crossJoin([1, 2].values(), ["a", "b"].values());

		expect(product.toArray()).toEqual([
			[1, "a"],
			[1, "b"],
			[2, "a"],
			[2, "b"],
		]);
	});

	it("crossJoin does not read the first iterable when a later one is empty", () => {
		function* naturals() {
			/* v8 ignore next */
			for (let i = 0; ; i++) yield i;
		}

		expect(crossJoin(naturals(), []).toArray()).toEqual([]);
	});
}
