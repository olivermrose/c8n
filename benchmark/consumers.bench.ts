import { describe } from "vite-plus/test";
import { count, every, find, forEach, indexOf, join, maxBy, reduce, some, sum, sumOf } from "c8n";
import { compare, createAccounts, createNumbers, SIZES } from "./_shared";

const isNonNegative = (n: number) => n >= 0;
const isNegative = (n: number) => n < 0;
const isEven = (n: number) => n % 2 === 0;
const add = (a: number, b: number) => a + b;

describe.each(SIZES)("n = %i", (size) => {
	const numbers = createNumbers(size);
	const accounts = createAccounts(size);
	const lastId = size - 1;

	compare("every (all pass)", {
		c8n: () => every(numbers, isNonNegative),
		"Iterator helpers": () => numbers.values().every(isNonNegative),
		Array: () => numbers.every(isNonNegative),
	});

	compare("some (none pass)", {
		c8n: () => some(numbers, isNegative),
		"Iterator helpers": () => numbers.values().some(isNegative),
		Array: () => numbers.some(isNegative),
	});

	compare("find (last element)", {
		c8n: () => find(accounts, (account) => account.id === lastId),
		"Iterator helpers": () => accounts.values().find((account) => account.id === lastId),
		Array: () => accounts.find((account) => account.id === lastId),
	});

	compare("indexOf (missing)", {
		c8n: () => indexOf(numbers, -1),
		Array: () => numbers.indexOf(-1),
	});

	compare("count", {
		c8n: () => count(numbers, isEven),
		"Array filter + length": () => numbers.filter(isEven).length,
		"for loop": () => {
			let result = 0;

			for (const n of numbers) {
				if (isEven(n)) {
					result++;
				}
			}

			return result;
		},
	});

	compare("reduce", {
		c8n: () => reduce(numbers, add, 0),
		"Iterator helpers": () => numbers.values().reduce(add, 0),
		Array: () => numbers.reduce(add, 0),
	});

	compare("sum", {
		c8n: () => sum(numbers),
		"Array reduce": () => numbers.reduce(add, 0),
		"for loop": () => {
			let result = 0;

			for (const n of numbers) {
				result += n;
			}

			return result;
		},
	});

	compare("sumOf", {
		c8n: () => sumOf(accounts, (account) => account.age),
		"Array reduce": () => accounts.reduce((total, account) => total + account.age, 0),
	});

	compare("maxBy", {
		c8n: () => maxBy(accounts, (account) => account.age),
		"Array reduce": () =>
			accounts.reduce((max, account) => (account.age > max.age ? account : max)),
	});

	compare("forEach", {
		c8n: () => {
			let total = 0;
			forEach(numbers, (n) => (total += n));
			return total;
		},
		"Iterator helpers": () => {
			let total = 0;
			numbers.values().forEach((n) => (total += n));
			return total;
		},
		Array: () => {
			let total = 0;
			numbers.forEach((n) => (total += n));
			return total;
		},
	});

	compare("join", {
		c8n: () => join(numbers, ","),
		Array: () => numbers.join(","),
	});
});
