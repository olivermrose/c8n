import { faker } from "@faker-js/faker";
import { test } from "vite-plus/test";

/**
 * Input sizes that every suite runs at. The small size shows the fixed cost of
 * a call, such as creating generators and closures. The large size shows the
 * cost per element.
 */
export const SIZES = [10, 10_000];

export interface Account {
	id: number;
	name: string;
	country: string;
	age: number;
	active: boolean;
	tags: string[];
}

const TAGS = ["admin", "beta", "billing", "support", "trial"];

/**
 * Returns {@link size} integers in the range `[0, size]`, so about a third of
 * the values are duplicates. The same size always returns the same values.
 */
export function createNumbers(size: number): number[] {
	faker.seed(size);

	return faker.helpers.multiple(() => faker.number.int({ max: size }), { count: size });
}

/**
 * Returns {@link size} accounts with sequential ids. The same size always
 * returns the same accounts.
 */
export function createAccounts(size: number): Account[] {
	faker.seed(size);

	return Array.from({ length: size }, (_, id) => ({
		id,
		name: faker.person.fullName(),
		country: faker.location.countryCode(),
		age: faker.number.int({ min: 18, max: 80 }),
		active: faker.datatype.boolean(),
		tags: faker.helpers.arrayElements(TAGS, { min: 0, max: 3 }),
	}));
}

interface Sink {
	value: unknown;
}

const sink: Sink = { value: undefined };

/**
 * Stores the result of a benchmarked function to avoid compiler optimizations.
 * https://vitest.dev/guide/benchmarking#dead-code-elimination
 */
function consume(value: unknown): void {
	sink.value = value;
}

/**
 * Registers a test that runs every variant as a benchmark in one comparison
 * table. Each variant must return its result so that lazy generators are
 * drained and the result is consumed.
 */
export function compare(name: string, variants: Record<string, () => unknown>): void {
	test(name, async ({ bench }) => {
		const registrations = Object.entries(variants).map(([variant, fn]) =>
			bench(variant, () => {
				consume(fn());
			}),
		);

		await bench.compare(...registrations, { time: 300, warmupTime: 100 });
	});
}
