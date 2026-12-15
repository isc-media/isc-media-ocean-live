import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const output = join(root, "dist");
const paths = ["index.html", "styles.css", "assets", "data/site.json", "data/vessels.json", "docs/sources.html", "src"];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const path of paths) {
  await cp(join(root, path), join(output, path), { recursive: true });
}

await writeFile(join(output, ".nojekyll"), "");

console.log(`Static site built in ${output}`);
