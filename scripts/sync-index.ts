import { glob, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const entries = ["src", "src/bigint"];

for (const dir of entries) {
	const cwd = join(import.meta.dirname, "..", dir);
	const files = await Array.fromAsync(glob("*.ts", { cwd, exclude: ["index.ts"] }));

	const modules = files
		.map((file) => file.slice(0, -3))
		.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

	const path = join(cwd, "index.ts");
	const current = await readFile(path, "utf8").catch(() => "");

	const eol = current.includes("\r\n") ? "\r\n" : "\n";
	const next = modules.map((name) => `export * from "./${name}";${eol}`).join("");

	if (current === next) continue;

	await writeFile(path, next);
	console.log(`Updated ${dir}/index.ts`);
}
