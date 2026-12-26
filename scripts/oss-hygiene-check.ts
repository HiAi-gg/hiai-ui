#!/usr/bin/env bun
/**
 * OSS Hygiene Gate for @hiai-gg/hiai-ui
 * Ensures no secrets, local paths, LAN IPs, wrong brand casing, or unapproved private names leak into public files.
 * Allowed ecosystem references: HiAi, DocsMint.com, Lark.Tours, ExpatFlow.com, Croco.Team, GoalsPlanning.com,
 * HiAi-Admin, HiAi-Observe, HiAi-Sound.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SCAN_DIRS = ['src', 'tests', 'static', 'docs'];
const SCAN_FILES = [
	'package.json',
	'README.md',
	'MIGRATION.md',
	'CHANGELOG.md',
	'SECURITY.md',
	'CODE_OF_CONDUCT.md',
	'CONTRIBUTING.md',
	'NOTICE',
	'LICENSE',
];
const SKIP_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.woff', '.woff2', '.ttf', '.ico', '.pdf', '.zip']);

const FORBIDDEN_PATTERNS: ReadonlyArray<{ label: string; re: RegExp }> = [
	{ label: 'private-key', re: /BEGIN\s+[A-Z ]*PRIVATE KEY/ },
	{ label: 'github-token', re: /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/ },
	{ label: 'openai-key', re: /\bsk-[A-Za-z0-9]{20,}\b/ },
	{ label: 'google-api-key', re: /\bAIza[0-9A-Za-z\-_]{35}\b/ },
	{ label: 'aws-key', re: /\bAKIA[0-9A-Z]{16}\b/ },
	{ label: 'slack-token', re: /\bxox[baprs]-[0-9A-Za-z\-]{10,}\b/ },
	{ label: 'mnt-data-path', re: /\/mnt\/data\// },
	{ label: 'home-vlgalib', re: /\/home\/vlgalib/ },
	{ label: 'username-vlgalib', re: /\bvlgalib\b/i },
	{ label: 'host-dev-01', re: /\bDEV-01\b/i },
	{ label: 'host-build-01', re: /\bBUILD-01\b/i },
	{ label: 'host-prod-01', re: /\bPROD-01\b/i },
	{ label: 'coolify', re: /\bCoolify\b/i },
	{ label: 'old-security-email', re: /hi-ai@proton\.me/i },
	{ label: 'old-conduct-email', re: /conduct@hiai-gg\.dev/i },
	{ label: 'internal-grok-artifact', re: /grok-portfolio|TEAM_BACKLOG|GROK_RESULT/i },
	{ label: 'brand-casing-HiAI', re: /\bHiAI\b/ },
	{ label: 'iherb', re: /iherb\.com/i },
	{ label: 'webs.cool', re: /webs\.cool/i },
	{ label: 'webs_cool', re: /webs_cool/i },
	{ label: 'legal@webs.cool', re: /legal@webs\.cool/i },
	{ label: '192.168.1.111', re: /192\.168\.1\.111/ },
	{ label: 'weazel', re: /\bweazel\b/i },
	{ label: 'tourlark', re: /tourlark/i },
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
