import { createFileRoute } from "@tanstack/react-router";
import { screenplayStatus } from "#/lib/screenplay-api";

/**
 * Read-only diagnostic for `/screenplay`: which source the reader would use and
 * how each kirector call answered. Uncached so it shows the current upstream
 * state. Exposes no secrets (booleans and status codes only).
 */
export const Route = createFileRoute("/api/screenplay-status")({
	server: {
		handlers: {
			GET: async () =>
				Response.json(await screenplayStatus(), {
					headers: {
						"cache-control": "no-store",
						"x-robots-tag": "noindex",
					},
				}),
		},
	},
});
