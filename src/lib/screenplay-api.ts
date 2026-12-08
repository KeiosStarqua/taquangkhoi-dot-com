import { createServerFn } from "@tanstack/react-start";
import {
	buildScreenplay,
	type Screenplay,
	type ScreenplayDocument,
	type ScreenplayPayload,
	type ScreenplayStory,
} from "#/data/screenplays";

const DEFAULT_PROJECT_ID = "f1f779c9-cbd5-4632-b6e4-fc6ef0ebe0a5";

export interface ScreenplayResult {
	screenplay: Screenplay | null;
	source: "live" | "snapshot";
}

type FetchInit = RequestInit & {
	cf?: { cacheTtl: number; cacheEverything: boolean };
};

/** `process.env` on the Worker (nodejs_compat) and in local dev; typed locally to keep node types out of the client. */
function workerEnv(): Record<string, string | undefined> {
	return (
		(
			globalThis as {
				process?: { env?: Record<string, string | undefined> };
			}
		).process?.env ?? {}
	);
}

/**
 * One project's screenplay from the kirector API (`KIRECTOR_API_URL`,
 * `KIRECTOR_API_TOKEN`, optional `KIRECTOR_PROJECT_ID`): the ScreenJSON
 * document, the story layer and the project record. Subrequests are cached
 * 60s at the edge; when kirector is unreachable the page falls back to the
 * last `pnpm sync:screenplays` snapshot.
 */
export const getScreenplay = createServerFn({ method: "GET" }).handler(
	async (): Promise<ScreenplayResult> => {
		// Cloudflare Workers inject bindings per request; never read these at module scope.
		const env = workerEnv();
		const base = env.KIRECTOR_API_URL?.replace(/\/+$/, "");
		const token = env.KIRECTOR_API_TOKEN;
		const projectId = env.KIRECTOR_PROJECT_ID ?? DEFAULT_PROJECT_ID;

		if (base && token) {
			const payload = await fetchPayload(base, token, projectId);
			if (payload)
				return { screenplay: buildScreenplay(payload), source: "live" };
		}

		return { screenplay: await snapshotScreenplay(), source: "snapshot" };
	},
);

/**
 * Uncached kirector probe for `GET /api/screenplay-status`: what the page would
 * use right now plus the status of each upstream call. Never returns secrets.
 */
export async function screenplayStatus(): Promise<{
	configured: { apiUrl: boolean; token: boolean; projectId: string };
	source: "live" | "snapshot";
	upstream: ScreenplayProbe[];
}> {
	const env = workerEnv();
	const base = env.KIRECTOR_API_URL?.replace(/\/+$/, "");
	const token = env.KIRECTOR_API_TOKEN;
	const projectId = env.KIRECTOR_PROJECT_ID ?? DEFAULT_PROJECT_ID;
	const configured = {
		apiUrl: Boolean(base),
		token: Boolean(token),
		projectId,
	};

	if (!base || !token) return { configured, source: "snapshot", upstream: [] };

	const upstream: ScreenplayProbe[] = [];
	const payload = await fetchPayload(base, token, projectId, upstream, true);
	return { configured, source: payload ? "live" : "snapshot", upstream };
}

/** One upstream call to kirector, recorded for `/api/screenplay-status`. */
export interface ScreenplayProbe {
	step: "screenplay" | "story" | "project";
	status: number | null;
	error: string | null;
	ms: number;
}

async function fetchPayload(
	base: string,
	token: string,
	projectId: string,
	probe?: ScreenplayProbe[],
	fresh = false,
): Promise<ScreenplayPayload | null> {
	const get = async (
		step: ScreenplayProbe["step"],
		path: string,
	): Promise<unknown> => {
		const started = Date.now();
		let response: Response;
		try {
			response = await fetch(`${base}${path}`, {
				headers: { Authorization: `Bearer ${token}` },
				signal: AbortSignal.timeout(5000),
				// Cloudflare edge cache: one kirector call per minute per edge.
				...(fresh
					? { cache: "no-store" }
					: { cf: { cacheTtl: 60, cacheEverything: true } }),
			} as FetchInit);
		} catch (error) {
			probe?.push({
				step,
				status: null,
				error: error instanceof Error ? error.name : "unknown",
				ms: Date.now() - started,
			});
			throw error;
		}
		probe?.push({
			step,
			status: response.status,
			error: response.ok ? null : `HTTP ${response.status}`,
			ms: Date.now() - started,
		});
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		return response.json();
	};
	const project = `/api/projects/${encodeURIComponent(projectId)}`;

	const [screenplay, story, record] = await Promise.allSettled([
		get("screenplay", `${project}/screenplay?full=1`),
		get("story", `${project}/story`),
		get("project", project),
	]);

	// Partial failures are silent on the page (story/record are optional), so log them.
	const failures = [screenplay, story, record].flatMap((result) =>
		result.status === "rejected" ? [String(result.reason)] : [],
	);
	if (failures.length > 0) {
		console.error("kirector unreachable:", failures.join(" | "));
	}
	if (screenplay.status === "rejected") return null;
	const body = screenplay.value as {
		screenplay?: { updated_at?: string; scenes?: number; elements?: number };
		document?: ScreenplayDocument;
	};
	if (!body.document) return null;

	return {
		document: body.document,
		summary: {
			updated_at: body.screenplay?.updated_at,
			scenes: body.screenplay?.scenes,
			elements: body.screenplay?.elements,
		},
		story:
			story.status === "fulfilled" ? (story.value as ScreenplayStory) : null,
		project:
			record.status === "fulfilled"
				? (record.value as ScreenplayPayload["project"])
				: null,
	};
}

/** The bundled export, loaded lazily so it never lands in the client bundle. */
async function snapshotScreenplay(): Promise<Screenplay | null> {
	const loaders = import.meta.glob("../data/screenplays.json", {
		import: "default",
	}) as Record<string, () => Promise<{ payload: ScreenplayPayload | null }>>;
	const load = Object.values(loaders)[0];
	if (!load) return null;
	const raw = await load();
	return raw.payload ? buildScreenplay(raw.payload) : null;
}
