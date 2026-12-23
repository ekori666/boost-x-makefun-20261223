import { copyFileSync, mkdirSync } from 'node:fs';
import { join, isAbsolute, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

function resolveDir(envName: string, fallback: string): string {
  const value = process.env[envName];
  if (!value) return fallback;
  return isAbsolute(value) ? value : join(here, value);
}

const BOT_DIR = resolveDir('MAKEFUN_BOT_DIR', '/bot');
const OUTPUT_DIR = resolveDir('MAKEFUN_OUTPUT_DIR', '/output');

try {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`Failed to copy POSTS.json from ${BOT_DIR} to ${OUTPUT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
