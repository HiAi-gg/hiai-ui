/**
 * Consumer Vite helper. svelte-tiptap's package.json only publishes
 * `types` + `svelte` conditions (no `default`/`import`), so Vite SSR
 * fails with "has no known '.' export" when the editor graph is loaded.
 * bits-ui and lucide-svelte ship compiled .svelte files that esbuild
 * cannot pre-bundle.
 *
 * In addition, `hiaiUi()` rewrites named `import { ... } from 'lucide-svelte'`
 * statements into direct `lucide-svelte/icons/<slug>` deep imports during Vite
 * transform so dev mode never triggers a 1,747-module barrel waterfall.
 *
 * Apply with `plugins: [hiaiUi(), sveltekit()]` in the consuming app.
 * Editor consumers still import `@hiai-gg/hiai-ui/editor`; this helper
 * does not pull that graph by itself.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

export const HIAI_UI_OPTIMIZE_DEPS_EXCLUDE = [
	"lucide-svelte",
	"bits-ui",
	"svelte-tiptap",
	"@hiai-gg/hiai-ui",
] as const;

export const HIAI_UI_SSR_NO_EXTERNAL = ["svelte-tiptap"] as const;

let cachedIconMap: Map<string, string> | null = null;

function getLucideIconMap(): Map<string, string> {
	if (cachedIconMap) return cachedIconMap;
	const map = new Map<string, string>();
	try {
		const req = createRequire(import.meta.url);
		const pkgPath = req.resolve("lucide-svelte/package.json");
		const distDir = join(dirname(pkgPath), "dist");

		const iconsIndex = readFileSync(join(distDir, "icons", "index.js"), "utf8");
		const iconRe = /default\s+as\s+([A-Za-z0-9_]+)\s*\}\s*from\s*['"]\.\/([^'"]+?)(?:\.svelte|\.js)?['"]/g;
		let m: RegExpExecArray | null;
		while ((m = iconRe.exec(iconsIndex)) !== null) {
			map.set(m[1], `lucide-svelte/icons/${m[2]}`);
		}

		try {
			const aliasesSrc = readFileSync(join(distDir, "aliases", "aliases.js"), "utf8");
			const aliasRe = /default\s+as\s+([A-Za-z0-9_]+)\s*\}\s*from\s*['"]\.\.\/icons\/([^'"]+?)(?:\.svelte|\.js)?['"]/g;
			while ((m = aliasRe.exec(aliasesSrc)) !== null) {
				if (!map.has(m[1])) {
					map.set(m[1], `lucide-svelte/icons/${m[2]}`);
				}
			}
		} catch {
			// aliases optional
		}
	} catch {
		// lucide-svelte not resolvable in this environment
	}
	cachedIconMap = map;
	return map;
}

const IMPORT_LUCIDE_RE =
	/\bimport\s+(?!type\b)\{([^}]*)\}\s*from\s*(['"])lucide-svelte\2\s*;?/g;

export function rewriteLucideImports(code: string, iconMap = getLucideIconMap()): string | null {
	if (!code.includes("lucide-svelte") || iconMap.size === 0) return null;
	let changed = false;
	const next = code.replace(IMPORT_LUCIDE_RE, (full, rawSpecifiers: string, quote: string) => {
		const parts = rawSpecifiers
			.split(",")
			.map((s) => s.trim())
			.filter(Boolean);
		if (parts.length === 0) return full;

		const deepLines: string[] = [];
		const keptParts: string[] = [];

		for (const part of parts) {
			if (part.startsWith("type ")) {
				keptParts.push(part);
				continue;
			}
			const asMatch = part.match(/^([A-Za-z0-9_]+)(?:\s+as\s+([A-Za-z0-9_]+))?$/);
			if (!asMatch) {
				keptParts.push(part);
				continue;
			}
			const imported = asMatch[1];
			const local = asMatch[2] ?? imported;
			const target = iconMap.get(imported);
			if (target) {
				deepLines.push(`import ${local} from ${quote}${target}${quote};`);
				changed = true;
			} else {
				keptParts.push(part);
			}
		}

		if (deepLines.length === 0) return full;
		if (keptParts.length > 0) {
			deepLines.push(`import { ${keptParts.join(", ")} } from ${quote}lucide-svelte${quote};`);
		}
		return deepLines.join("\n");
	});
	return changed ? next : null;
}

export function hiaiUi() {
	return {
		name: "hiai-ui",
		enforce: "pre" as const,
		config() {
			return {
				optimizeDeps: {
					exclude: [...HIAI_UI_OPTIMIZE_DEPS_EXCLUDE],
				},
				ssr: {
					noExternal: [...HIAI_UI_SSR_NO_EXTERNAL],
				},
			};
		},
		transform(code: string, id: string) {
			if (process.env.VITEST) return null;
			const cleanId = id.split("?")[0];
			if (!/\.(svelte|ts|js|mts|mjs)$/.test(cleanId)) return null;
			if (cleanId.includes("node_modules") && !cleanId.includes("@hiai-gg/hiai-ui")) return null;
			const rewritten = rewriteLucideImports(code);
			if (!rewritten) return null;
			return { code: rewritten, map: null };
		},
	};
}
