import { afterEach, describe, expect, it, vi } from "vitest";
import { screenplayStatus } from "./screenplay-api";

describe("screenplayStatus", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	it("reports the snapshot and no upstream calls when kirector is not configured", async () => {
		vi.stubEnv("KIRECTOR_API_URL", "");
		vi.stubEnv("KIRECTOR_API_TOKEN", "");

		const status = await screenplayStatus();

		expect(status.configured.apiUrl).toBe(false);
		expect(status.configured.token).toBe(false);
		expect(status.source).toBe("snapshot");
		expect(status.upstream).toEqual([]);
	});

	it("reports each upstream status when kirector fails", async () => {
		vi.stubEnv("KIRECTOR_API_URL", "https://kirector.test");
		vi.stubEnv("KIRECTOR_API_TOKEN", "test-token");
		vi.spyOn(globalThis, "fetch").mockResolvedValue(
			new Response("{}", { status: 500 }),
		);

		const status = await screenplayStatus();

		expect(status.source).toBe("snapshot");
		expect(status.upstream.map((call) => call.status)).toEqual([500, 500, 500]);
		expect(status.upstream.map((call) => call.error)).toEqual([
			"HTTP 500",
			"HTTP 500",
			"HTTP 500",
		]);
	});
});
