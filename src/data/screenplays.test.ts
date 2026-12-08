import { describe, expect, it } from "vitest";
import {
	buildScreenplay,
	characterStats,
	countCues,
	countDialogue,
	localize,
	locationStats,
	type ScreenplayPayload,
	slugline,
} from "./screenplays";

const payload: ScreenplayPayload = {
	document: {
		title: { vi: "Phim thử" },
		logline: { vi: "Một dòng logline" },
		genre: ["drama"],
		lang: "vi",
		characters: [
			{ id: "a", name: "AN" },
			{ id: "b", name: "BÌNH" },
		],
		document: {
			scenes: [
				{
					id: "s1",
					heading: {
						context: "INT",
						setting: "QUÁN",
						time: "DAY",
						desc: { vi: "Mở đầu" },
					},
					cast: ["a"],
					body: [
						{ type: "action", text: { vi: "Hành động" } },
						{ type: "character", character: "a" },
						{ type: "dialogue", character: "a", text: { vi: "Chào" } },
					],
				},
				{
					id: "s2",
					heading: { context: "EXT", setting: "QUÁN", time: "NIGHT" },
					cast: ["a", "b"],
					body: [{ type: "dialogue", character: "b", text: { vi: "Ừ" } }],
				},
				{
					id: "s3",
					heading: { context: "INT", setting: "NHÀ" },
					body: [],
				},
			],
		},
	},
	summary: { updated_at: "2026-01-02T00:00:00.000Z" },
	story: { synopsis: "Tóm tắt thật", acts: [] },
	project: { status: "development", genre: "drama" },
};

describe("localize", () => {
	it("prefers the script's own language", () => {
		expect(localize({ vi: "Xin chào", en: "Hello" }, "vi")).toBe("Xin chào");
		expect(localize({ vi: "Xin chào", en: "Hello" }, "en")).toBe("Hello");
	});

	it("falls back to the other language, then empty", () => {
		expect(localize({ en: "Only English" }, "vi")).toBe("Only English");
		expect(localize(undefined, "vi")).toBe("");
	});
});

describe("slugline", () => {
	it("joins context, setting and time", () => {
		expect(slugline({ context: "INT", setting: "ROOF", time: "NIGHT" })).toBe(
			"INT. ROOF - NIGHT",
		);
	});

	it("drops a context that already ends in a dot", () => {
		expect(slugline({ context: "EXT.", setting: "STREET" })).toBe(
			"EXT. STREET",
		);
	});

	it("is empty without a heading", () => {
		expect(slugline(undefined)).toBe("");
	});
});

describe("buildScreenplay", () => {
	const screenplay = buildScreenplay(payload);

	it("keeps the real synopsis and metadata", () => {
		expect(localize(screenplay.synopsis, "vi")).toBe("Tóm tắt thật");
		expect(screenplay.status).toBe("development");
		expect(screenplay.updatedAt).toBe("2026-01-02T00:00:00.000Z");
	});

	it("numbers scenes from the heading, falling back to order", () => {
		expect(screenplay.scenes.map((s) => s.no)).toEqual([1, 2, 3]);
	});

	it("counts dialogue and cues", () => {
		expect(countDialogue(screenplay)).toBe(2);
		expect(countCues(screenplay)).toBe(1);
	});
});

describe("characterStats", () => {
	it("counts scenes and dialogue per character", () => {
		const stats = characterStats(buildScreenplay(payload));
		expect(stats[0]).toMatchObject({
			id: "a",
			name: "AN",
			sceneCount: 2,
			dialogueCount: 1,
		});
		expect(stats[1]).toMatchObject({
			id: "b",
			name: "BÌNH",
			sceneCount: 1,
			dialogueCount: 1,
		});
	});
});

describe("locationStats", () => {
	it("dedupes settings and keeps the first scene", () => {
		const locations = locationStats(buildScreenplay(payload));
		expect(locations[0]).toMatchObject({
			setting: "QUÁN",
			sceneCount: 2,
			firstSceneNo: 1,
		});
		expect(locations[1]).toMatchObject({ setting: "NHÀ", sceneCount: 1 });
	});
});
