#!/usr/bin/env node
// Exports one kirector project's screenplay, story layer and project record into
// `src/data/screenplays.json` through the kirector CLI (never its database).
// This snapshot is the fallback when the live API is unreachable.
// Run `pnpm sync:screenplays` after editing, then deploy.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const projectId =
	process.env.KIRECTOR_PROJECT_ID ?? "f1f779c9-cbd5-4632-b6e4-fc6ef0ebe0a5";
const kirector = process.env.KIRECTOR_BIN ?? "kirector";
const outPath = fileURLToPath(
	new URL("../src/data/screenplays.json", import.meta.url),
);

const run = (args) =>
	execFileSync(kirector, args, {
		encoding: "utf8",
		maxBuffer: 64 * 1024 * 1024,
	});

/** JSON from a CLI command, or null when the command exits with `missingStatus`. */
function json(args, missingStatus) {
	try {
		return JSON.parse(run(args));
	} catch (error) {
		if (error.status === missingStatus) return null;
		throw error;
	}
}

let payload = null;
const document = json(["screenplay", "export", projectId], 404);
if (document) {
	const status = json(["screenplay", "status", projectId, "--json"], 404);
	const story = json(["story", "show", projectId, "--json"], 404);
	const project = json(["project", "show", projectId, "--json"], 404);
	payload = {
		document,
		summary: status?.screenplay ?? undefined,
		story: story ?? null,
		project: project ?? null,
	};
}

writeFileSync(outPath, `${JSON.stringify({ payload }, null, 2)}\n`);
console.log(
	payload
		? `Wrote "${Object.values(payload.document.title ?? {})[0] ?? projectId}" ` +
				`(${payload.summary?.scenes ?? 0} scenes) to ${outPath}`
		: `Project ${projectId} has no screenplay; wrote an empty export to ${outPath}`,
);
