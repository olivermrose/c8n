// oxlint-disable-next-line no-unused-vars - jsdoc
import type { last } from "./";

/**
 * Returns the first element in the {@link iterable} or `undefined` if it is
 * empty.
 *
 * @see {@link last}
 *
 * @example
 * ```ts
 * import { first } from "c8n";
 *
 * function* naturals() {
 * 	for (let i = 0; ; i++) yield i;
 * }
 *
 * console.log(first(naturals()));
 * // => 0
 *
 * console.log(first([]));
 * // => undefined
 * ```
 */
export function first<T>(iterable: Iterable<T>): T | undefined {
	const iterator = iterable[Symbol.iterator]();
	const result = iterator.next();

	if (result.done) return undefined;

	iterator.return?.();

	return result.value;
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("first", () => {
		function* naturals() {
			/* v8 ignore next */
			for (let i = 0; ; i++) yield i;
		}

		expect(first(naturals())).toBe(0);
		expect(first([])).toBeUndefined();
	});

	it("first closes the iterator", () => {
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

		expect(first(source())).toBe(1);
		expect(closed).toBe(true);
	});

	it("first ignores the return value of an empty generator", () => {
		// oxlint-disable-next-line require-yield
		function* empty(): Generator<number, number> {
			return 42;
		}

		expect(first(empty())).toBeUndefined();
	});
}
