import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const serverDir = join(process.cwd(), ".next", "server");
const chunksDir = join(serverDir, "chunks");

if (!existsSync(chunksDir)) {
  process.exit(0);
}

mkdirSync(serverDir, { recursive: true });

for (const file of readdirSync(chunksDir)) {
  const source = join(chunksDir, file);
  const target = join(serverDir, file);
  if (statSync(source).isFile() && file.endsWith(".js")) {
    copyFileSync(source, target);
  }
}
