import { describe } from "vite-plus/test";
import { map, sum } from "c8n";
import { compare, createNumbers, SIZES } from "./_shared";

const double = (n: number) => n * 2;

// c8n accepts any iterable, so these suites run the same function over
// different sources to show the cost of each source's iterator. Every source
// holds the same unique values so that each one yields the same elements.
describe.each(SIZES)("n = %i", (size) => {
	const numbers = [...new Set(createNumbers(size))];
	const set = new Set(numbers);
	const entries = new Map(numbers.map((n, i) => [i, n]));

	function* generate() {
		yield* numbers;
	}

	compare("sum by source", {
		Array: () => sum(numbers),
		Set: () => sum(set),
		"Map values": () => sum(entries.values()),
		Generator: () => sum(generate()),
	});

	compare("map by source", {
		Array: () => map(numbers, double).toArray(),
		Set: () => map(set, double).toArray(),
		"Map values": () => map(entries.values(), double).toArray(),
		Generator: () => map(generate(), double).toArray(),
	});
});
