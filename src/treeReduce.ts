// A symbol marks empty slots because elements may be `undefined`
const empty = Symbol("c8n:empty");

/**
 * Returns a single value by combining the elements of the {@link iterable} with
 * {@link operation} in a balanced binary tree, rather than left-to-right as
 * {@link reduce} does.
 *
 * Adjacent elements are combined pairwise, then the results are combined
 * pairwise, and so on, until a single value remains. This keeps the depth of
 * nested {@link operation} calls logarithmic in the number of elements, which is
 * useful for operations where a balanced combination order matters, such as
 * floating point summation or building balanced expression trees.
 *
 * @throws {TypeError} Thrown if the {@link iterable} is empty.
 *
 * @example
 * ```ts
 * import { treeReduce } from "c8n";
 *
 * const sum = treeReduce([1, 2, 3, 4, 5], (a, b) => a + b);
 *
 * console.log(sum);
 * // => 15
 * ```
 *
 * @example
 * ```ts
 * import { treeReduce } from "c8n";
 *
 * const expr = treeReduce(["a", "b", "c", "d"], (a, b) => `(${a} ${b})`);
 *
 * console.log(expr);
 * // => "((a b) (c d))"
 * ```
 */
export function treeReduce<T>(iterable: Iterable<T>, operation: (a: T, b: T) => T): T {
	// A stack of partial results, where the entry at index `i` (when not
	// empty) holds a value combined from exactly 2 ** i elements. Combining two
	// entries of equal size produces an entry of the next size up, mirroring
	// the carry behaviour of binary addition and keeping the combination tree
	// balanced.
	const stack: (T | typeof empty)[] = [];

	for (const element of iterable) {
		let value = element;
		let i = 0;

		for (; i < stack.length && stack[i] !== empty; i++) {
			value = operation(stack[i] as T, value);
			stack[i] = empty;
		}

		stack[i] = value;
	}

	if (stack.length === 0) {
		throw new TypeError("Tree reduce of a done iterator");
	}

	// Collapse any remaining partial results from smallest to largest so the
	// final combination order stays balanced.
	let accumulator: T | typeof empty = empty;

	for (const pending of stack) {
		if (pending !== empty) {
			accumulator = accumulator === empty ? pending : operation(pending, accumulator);
		}
	}

	return accumulator as T;
}

if (import.meta.vitest) {
	const { it, expect } = import.meta.vitest;

	it("treeReduce", () => {
		expect(treeReduce([1, 2, 3, 4, 5], (a, b) => a + b)).toBe(15);
		expect(treeReduce([42], (a, b) => a + b)).toBe(42);
	});

	it("treeReduce combines in a balanced order", () => {
		expect(treeReduce(["a", "b", "c", "d"], (a, b) => `(${a} ${b})`)).toBe("((a b) (c d))");
	});

	it("treeReduce throws with empty iterable", () => {
		expect(() => treeReduce([], () => 0)).toThrow("done iterator");
	});

	it("treeReduce with undefined elements", () => {
		const result = treeReduce([undefined, "a", undefined, "b"], (a, b) => `(${a} ${b})`);

		expect(result).toBe("((undefined a) (undefined b))");
	});
}
