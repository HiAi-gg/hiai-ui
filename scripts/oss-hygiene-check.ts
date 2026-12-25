#!/usr/bin/env bun
/**
 * OSS Hygiene Gate for @hiai-gg/hiai-ui
 * Ensures no private brand names, domains, emails, or LAN IPs leak into public source/tests/docs.
 * Allowed references: HiAi / hiai, DocsMint / docsmint.com.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SCAN_DIRS = ['src', 'tests'];
const SCAN_FILES = ['package.json', 'README.md', 'MIGRATION.md'];
const SKIP_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.woff', '.woff2', '.ttf', '.ico', '.pdf', '.zip']);

const FORBIDDEN_PATTERNS: ReadonlyArray<{ label: string; re: RegExp }> = [
	{ label: 'webs.cool', re: /webs\.cool/i },
	{ label: 'webs_cool', re: /webs_cool/i },
	{ label: 'legal@webs.cool', re: /legal@webs\.cool/i },
	{ label: 'croco.team', re: /croco\.team/i },
	{ label: '192.168.1.111', re: /192\.168\.1\.111/ },
	{ label: 'weazel', re: /\bweazel\b/i },
	{ label: 'tourlark', re: /tourlark/i },
	{ label: 'lark.tours', re: /lark\.tours/i },
	{ label: 'hypeisreal', re: /hypeisreal/i },
	{ label: 'tinyfuture', re: /tinyfuture/i },
	{ label: 'dwellsage', re: /dwellsage/i },
	{ label: 'cucoj', re: /\bcucoj\b/i },
	{ label: 'joinai', re: /\bjoinai\b/i },
	{ label: 'withusbetter', re: /withusbetter/i },
	{ label: 'pixelbestie', re: /pixelbestie/i },
	{ label: 'kindredage', re: /kindredage/i },
	{ label: 'machinefield', re: /machinefield/i },
	{ label: 'thecupof', re: /thecupof/i },
];

// Explicit allowlist for legacy compatibility bridge filenames or historical comments if ever needed
const IGNORE_FILES = new Set<string>(['scripts/oss-hygiene-check.ts']);

function walk(dir: string, out: string[]): void {
	let entries: string[];
	try {
		entries = readdirSync(dir);
	} catch {
		return;
	}
	for (const entry of entries) {
		if (entry === 'node_modules' || entry === 'dist' || entry === '.svelte-kit' || entry === '.git') continue;
		const full = join(dir, entry);
		const st = statSync(full);
		if (st.isDirectory()) {
			walk(full, out);
		} else if (st.isFile()) {
			const dot = entry.lastIndexOf('.');
			const ext = dot >= 0 ? entry.slice(dot).toLowerCase() : '';
			if (!SKIP_EXT.has(ext)) out.push(full);
		}
	}
}

const files: string[] = [];
for (const d of SCAN_DIRS) walk(join(ROOT, d), files);
for (const f of SCAN_FILES) {
	const full = join(ROOT, f);
	try {
		if (statSync(full).isFile()) files.push(full);
	} catch {
		// optional file
	}
}

const violations: string[] = [];
for (const file of files) {
	const rel = relative(ROOT, file).replace(/\\/g, '/');
	if (IGNORE_FILES.has(rel)) continue;
	const text = readFileSync(file, 'utf8');
	const lines = text.split(/\r?\n/);
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		for (const p of FORBIDDEN_PATTERNS) {
			if (p.re.test(line)) {
				violations.push(`${rel}:${i + 1} [${p.label}] ${line.trim().slice(0, 120)}`);
			}
		}
	}
}

if (violations.length > 0) {
	console.error(`OSS hygiene check failed with ${violations.length} violation(s):`);
	for (const v of violations.slice(0, 100)) console.error('  ' + v);
	if (violations.length > 100) console.error(`  ... and ${violations.length - 100} more`);
	process.exit(1);
}

console.log(`OSS hygiene check passed (${files.length} files scanned, 0 violations).`);
