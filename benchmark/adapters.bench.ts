import { describe } from "vite-plus/test";
import {
	chunks,
	concat,
	dedupe,
	drop,
	filter,
	filterMap,
	flatMap,
	map,
	take,
	takeWhile,
	unique,
	uniqueBy,
	windows,
	withIndex,
	zip,
} from "c8n";
import { compare, createAccounts, createNumbers, SIZES } from "./_shared";

const double = (n: number) => n * 2;
const isEven = (n: number) => n % 2 === 0;

describe.each(SIZES)("n = %i", (size) => {
	const numbers = createNumbers(size);
	const others = numbers.map((n) => n + 1);
	const sorted = numbers.toSorted((a, b) => a - b);
	const accounts = createAccounts(size);
	const half = Math.floor(size / 2);
	const belowHalf = (n: number) => n < half;

	compare("map", {
		c8n: () => map(numbers, double).toArray(),
		"Iterator helpers": () => numbers.values().map(double).toArray(),
		Array: () => numbers.map(double),
	});

	compare("filter", {
		c8n: () => filter(numbers, isEven).toArray(),
		"Iterator helpers": () => numbers.values().filter(isEven).toArray(),
		Array: () => numbers.filter(isEven),
	});

	compare("filterMap", {
		c8n: () => filterMap(numbers, (n) => (isEven(n) ? n + 1 : undefined)).toArray(),
		"Iterator helpers": () =>
			numbers
				.values()
				.filter(isEven)
				.map((n) => n + 1)
				.toArray(),
		"Array flatMap": () => numbers.flatMap((n) => (isEven(n) ? [n + 1] : [])),
	});

	compare("flatMap", {
		c8n: () => flatMap(accounts, (account) => account.tags).toArray(),
		"Iterator helpers": () =>
			accounts
				.values()
				.flatMap((account) => account.tags)
				.toArray(),
		Array: () => accounts.flatMap((account) => account.tags),
	});

	compare("take (10)", {
		c8n: () => take(numbers, 10).toArray(),
		"Iterator helpers": () => numbers.values().take(10).toArray(),
		"Array slice": () => numbers.slice(0, 10),
	});

	compare("drop (half)", {
		c8n: () => drop(numbers, half).toArray(),
		"Iterator helpers": () => numbers.values().drop(half).toArray(),
		"Array slice": () => numbers.slice(half),
	});

	compare("takeWhile", {
		c8n: () => takeWhile(sorted, belowHalf).toArray(),
		"Array findIndex + slice": () => {
			const end = sorted.findIndex((n) => !belowHalf(n));
			return end === -1 ? sorted.slice() : sorted.slice(0, end);
		},
	});

	compare("withIndex", {
		c8n: () => withIndex(numbers).toArray(),
		"Array entries": () => numbers.entries().toArray(),
	});

	compare("zip", {
		c8n: () => zip(numbers, others).toArray(),
		"Array map": () => numbers.map((n, i) => [n, others[i]]),
	});

	compare("concat", {
		c8n: () => concat(numbers, others).toArray(),
		Array: () => numbers.concat(others),
	});

	compare("chunks (16)", {
		c8n: () => chunks(numbers, 16).toArray(),
		"Array slice loop": () => {
			const result = [];

			for (let i = 0; i < numbers.length; i += 16) {
				result.push(numbers.slice(i, i + 16));
			}

			return result;
		},
	});

	compare("windows (4)", {
		c8n: () => windows(numbers, 4).toArray(),
		"Array slice loop": () => {
			const result = [];

			for (let i = 0; i + 4 <= numbers.length; i++) {
				result.push(numbers.slice(i, i + 4));
			}

			return result;
		},
	});

	compare("unique", {
		c8n: () => unique(numbers).toArray(),
		"Set spread": () => [...new Set(numbers)],
	});

	compare("uniqueBy", {
		c8n: () => uniqueBy(accounts, (account) => account.country).toArray(),
		"Map loop": () => {
			const seen = new Map<string, (typeof accounts)[number]>();

			for (const account of accounts) {
				if (!seen.has(account.country)) {
					seen.set(account.country, account);
				}
			}

			return [...seen.values()];
		},
	});

	compare("dedupe (sorted)", {
		c8n: () => dedupe(sorted).toArray(),
		"Array filter": () => sorted.filter((n, i) => i === 0 || n !== sorted[i - 1]),
	});
});
