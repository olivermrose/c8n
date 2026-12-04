import { describe } from "vite-plus/test";
import {
	associateBy,
	countBy,
	difference,
	groupBy,
	intersect,
	median,
	partition,
	symmetricDifference,
	toSet,
	treeReduce,
	union,
} from "c8n";
import { type Account, compare, createAccounts, createNumbers, SIZES } from "./_shared";

const add = (a: number, b: number) => a + b;

describe.each(SIZES)("n = %i", (size) => {
	const numbers = createNumbers(size);
	const others = numbers.map((n) => n + Math.floor(size / 2));
	const accounts = createAccounts(size);

	compare("groupBy", {
		c8n: () => groupBy(accounts, (account) => account.country),
		"Map.groupBy": () => Map.groupBy(accounts, (account) => account.country),
	});

	compare("countBy", {
		c8n: () => countBy(accounts, (account) => account.country),
		"Map loop": () => {
			const counts = new Map<string, number>();

			for (const account of accounts) {
				counts.set(account.country, (counts.get(account.country) ?? 0) + 1);
			}

			return counts;
		},
	});

	compare("associateBy", {
		c8n: () => associateBy(accounts, (account) => account.id),
		"Map constructor": () => new Map(accounts.map((account) => [account.id, account])),
	});

	compare("partition", {
		c8n: () => {
			const [active, inactive] = partition(accounts, (account) => account.active);
			return [active.toArray(), inactive.toArray()];
		},
		"Array filter twice": () => [
			accounts.filter((account) => account.active),
			accounts.filter((account) => !account.active),
		],
		"for loop": () => {
			const active: Account[] = [];
			const inactive: Account[] = [];

			for (const account of accounts) {
				(account.active ? active : inactive).push(account);
			}

			return [active, inactive];
		},
	});

	compare("toSet", {
		c8n: () => toSet(numbers),
		"Set constructor": () => new Set(numbers),
	});

	// The native variants build their Sets inside the benchmark because the
	// c8n functions take plain iterables and build the Sets themselves.
	compare("union", {
		c8n: () => union(numbers, others).toArray(),
		"Set methods": () => [...new Set(numbers).union(new Set(others))],
	});

	compare("intersect", {
		c8n: () => intersect(numbers, others).toArray(),
		"Set methods": () => [...new Set(numbers).intersection(new Set(others))],
	});

	compare("difference", {
		c8n: () => difference(numbers, others).toArray(),
		"Set methods": () => [...new Set(numbers).difference(new Set(others))],
	});

	compare("symmetricDifference", {
		c8n: () => symmetricDifference(numbers, others).toArray(),
		"Set methods": () => [...new Set(numbers).symmetricDifference(new Set(others))],
	});

	compare("median", {
		c8n: () => median(numbers),
		"Float64Array sort": () => {
			const sorted = Float64Array.from(numbers).sort();
			const mid = sorted.length >> 1;

			return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
		},
	});

	compare("treeReduce (sum)", {
		c8n: () => treeReduce(numbers, add),
		"Array reduce": () => numbers.reduce(add),
	});
});
