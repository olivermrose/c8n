import { describe } from "vite-plus/test";
import { filter, groupBy, map, pipe, sum, take } from "c8n";
import { compare, createAccounts, createNumbers, SIZES } from "./_shared";

const isEven = (n: number) => n % 2 === 0;
const square = (n: number) => n * n;
const add = (a: number, b: number) => a + b;

describe.each(SIZES)("n = %i", (size) => {
	const numbers = createNumbers(size);
	const accounts = createAccounts(size);

	compare("filter → map → take (10)", {
		c8n: () => take(map(filter(numbers, isEven), square), 10).toArray(),
		"c8n pipe": () =>
			pipe(
				numbers,
				(iter) => filter(iter, isEven),
				(iter) => map(iter, square),
				(iter) => take(iter, 10),
			).toArray(),
		"Iterator helpers": () => numbers.values().filter(isEven).map(square).take(10).toArray(),
		Array: () => numbers.filter(isEven).map(square).slice(0, 10),
	});

	compare("filter → map → sum", {
		c8n: () => sum(map(filter(numbers, isEven), square)),
		"Iterator helpers": () => numbers.values().filter(isEven).map(square).reduce(add, 0),
		Array: () => numbers.filter(isEven).map(square).reduce(add, 0),
		"for loop": () => {
			let result = 0;

			for (const n of numbers) {
				if (isEven(n)) {
					result += square(n);
				}
			}

			return result;
		},
	});

	compare("filter → groupBy", {
		c8n: () =>
			groupBy(
				filter(accounts, (account) => account.active),
				(account) => account.country,
			),
		"Map.groupBy + Iterator helpers": () =>
			Map.groupBy(
				accounts.values().filter((account) => account.active),
				(account) => account.country,
			),
		"Map.groupBy + Array": () =>
			Map.groupBy(
				accounts.filter((account) => account.active),
				(account) => account.country,
			),
	});
});
