export type Split<T> = [prefix: IteratorObject<T, undefined>, rest: IteratorObject<T, undefined>];

/**
 * Splits the {@link iterable} into a prefix and the rest while reading it only
 * once, so that one-shot iterators such as generators can be split. The prefix
 * ends after {@link limit} elements or before the first element that fails the
 * {@link predicate}, whichever comes first.
 *
 * Either half can be read first. When the rest is read first, it buffers the
 * prefix elements it has to read past so that the prefix can still yield them.
 */
export function split<T>(
	iterable: Iterable<T>,
	limit: number,
	predicate?: (element: T) => boolean,
): Split<T> {
	const buffer: T[] = [];

	let source: Iterator<T> | undefined;
	let current: T | undefined;
	let boundary: T | undefined;
	let taken = 0;
	let prefixEnded = false;
	let sourceEnded = false;
	let hasBoundary = false;

	function open(): Iterator<T> {
		source ??= iterable[Symbol.iterator]();
		return source;
	}

	// Reads the next prefix element into `current`. Returns `false` once the
	// prefix has ended.
	function readPrefix(): boolean {
		if (prefixEnded) {
			return false;
		}

		if (taken >= limit) {
			prefixEnded = true;
			return false;
		}

		const iterator = open();
		const result = iterator.next();

		if (result.done) {
			prefixEnded = true;
			sourceEnded = true;

			return false;
		}

		if (predicate !== undefined) {
			let matches: boolean;

			try {
				matches = predicate(result.value);
			} catch (error) {
				prefixEnded = true;
				sourceEnded = true;
				iterator.return?.();

				throw error;
			}

			// The element that ends the prefix is the first element of the rest.
			if (!matches) {
				prefixEnded = true;
				hasBoundary = true;
				boundary = result.value;
				return false;
			}
		}

		taken++;
		current = result.value;
		return true;
	}

	function* prefix(): Generator<T, undefined> {
		let index = 0;

		while (true) {
			if (index < buffer.length) {
				yield buffer[index++];
			} else if (readPrefix()) {
				yield current as T;
			} else {
				return;
			}
		}
	}

	function* rest(): Generator<T, undefined> {
		while (readPrefix()) {
			buffer.push(current as T);
		}

		if (hasBoundary) {
			const value = boundary as T;

			hasBoundary = false;
			boundary = undefined;

			yield value;
		}

		if (sourceEnded) {
			return;
		}

		const iterator = open();

		yield* { [Symbol.iterator]: () => iterator };
	}

	return [prefix(), rest()];
}
