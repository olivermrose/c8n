import { faker } from "@faker-js/faker";
import { test, describe } from "vite-plus/test";
import { every, filter, find, forEach, map, reduce, some } from "../src";

const accounts = faker.helpers.multiple(
	() => {
		return {
			name: faker.person.fullName(),
			email: faker.internet.email(),
			address: faker.location.streetAddress(),
			creditCard: {
				issuer: faker.finance.creditCardIssuer(),
				number: faker.finance.creditCardNumber(),
				security: faker.finance.creditCardCVV(),
				pin: faker.finance.pin(6),
			},
			username: faker.internet.username(),
			birthday: faker.date.birthdate(),
			age: faker.number.int({ min: 18, max: 80 }),
			createdAt: faker.date.recent({ days: 30 }),
		};
	},
	{ count: 200 },
);

const numbers = faker.helpers.multiple(() => faker.number.int(), { count: 200 });

describe("every", () => {
	test("function", async ({ bench }) => {
		await bench("function", () => {
			every(numbers, (n) => n > 0);
		}).run();
	});

	test("native", async ({ bench }) => {
		await bench("native", () => {
			numbers.values().every((n) => n > 0);
		}).run();
	});
});

describe("filter", () => {
	test("function", async ({ bench }) => {
		await bench("function", () => {
			filter(accounts, (account) => account.age > 30);
		}).run();
	});

	test("native", async ({ bench }) => {
		await bench("native", () => {
			accounts.values().filter((account) => account.age > 30);
		}).run();
	});
});

describe("find", () => {
	test("function", async ({ bench }) => {
		await bench("function", () => {
			find(accounts, (account) => account.age > 30);
		}).run();
	});

	test("native", async ({ bench }) => {
		await bench("native", () => {
			accounts.values().find((account) => account.age > 30);
		}).run();
	});
});

describe("forEach", () => {
	test("function", async ({ bench }) => {
		await bench("function", () => {
			const people = [];

			forEach(accounts, (account) => {
				people.push(`${account.name} (${account.email}); ${account.age} y/o`);
			});
		}).run();
	});

	test("native", async ({ bench }) => {
		await bench("native", () => {
			const people = [];

			accounts.values().forEach((account) => {
				people.push(`${account.name} (${account.email}); ${account.age} y/o`);
			});
		}).run();
	});
});

describe("map", () => {
	test("function", async ({ bench }) => {
		await bench("function", () => {
			map(accounts, (account) => account.name);
		}).run();
	});

	test("native", async ({ bench }) => {
		await bench("native", () => {
			accounts.values().map((account) => account.name);
		}).run();
	});
});

describe("reduce", () => {
	test("function", async ({ bench }) => {
		await bench("function", () => {
			reduce(numbers, (a, b) => a + b, 0);
		}).run();
	});

	test("native", async ({ bench }) => {
		await bench("native", () => {
			numbers.values().reduce((a, b) => a + b, 0);
		}).run();
	});
});

describe("some", () => {
	test("function", async ({ bench }) => {
		await bench("function", () => {
			some(numbers, (n) => n > 100);
		}).run();
	});

	test("native", async ({ bench }) => {
		await bench("native", () => {
			numbers.values().some((n) => n > 100);
		}).run();
	});
});
