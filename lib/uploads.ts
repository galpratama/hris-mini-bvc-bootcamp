import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const uploadPath = (name: string) =>
  path.join(/* turbopackIgnore: true */ process.cwd(), "uploads", path.basename(name));

export async function saveUpload(name: string, data: Buffer) {
  await mkdir(path.dirname(uploadPath(name)), { recursive: true });
  await writeFile(uploadPath(name), data);
}

export function readUpload(name: string) {
  return readFile(uploadPath(name)).catch(() => null);
}
