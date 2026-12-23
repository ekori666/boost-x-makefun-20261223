import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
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

const POST_URL = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
} catch (err) {
  fail(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
}

let data: unknown;
try {
  data = JSON.parse(raw);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

if (typeof data !== 'object' || data === null || Array.isArray(data)) {
  fail('POSTS.json must be an object with a "posts" array.');
}
const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail('POSTS.json "posts" must be an array of 1 to 4 entries.');
}

const handles = new Set<string>();
const seen = new Set<string>();
for (const item of posts) {
  if (typeof item !== 'string') {
    fail('Each post entry must be a string URL.');
  }
  const match = item.match(POST_URL);
  if (!match) {
    fail(`Invalid post URL (expected https://x.com/<handle>/status/<id>): ${item}`);
  }
  const handle = match[1];
  handles.add(handle);
  if (seen.has(item)) {
    fail(`Duplicate post URL: ${item}`);
  }
  seen.add(item);
}
if (handles.size !== 1) {
  fail('All post URLs must share the same X handle.');
}

try {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  fail(`POSTS.json could not be copied from ${BOT_DIR} to ${OUTPUT_DIR}: ${(err as Error).message}`);
}
