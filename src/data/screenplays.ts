/**
 * Screenplay model for the `/screenplay` pages. One raw payload (kirector live
 * API or the `pnpm sync:screenplays` snapshot) is normalized here; every page
 * reads the same shape.
 */

export type Localized = Record<string, string>;

export interface ScreenplayCharacter {
	id: string;
	name: string;
	aliases?: string[];
	desc?: Localized;
}

export interface SceneHeading {
	context?: string;
	setting?: string;
	time?: string;
	/** Production note for the scene (real heading `desc`, not script text). */
	desc?: Localized;
	no?: number;
}

export interface SceneBlock {
	id?: string;
	/** `action`, `character` (cue), `dialogue`, `parenthetical`, `transition`, `general`, ... */
	type: string;
	text?: Localized;
	character?: string;
}

export interface ScreenplayScene {
	id: string;
	title?: string;
	heading?: SceneHeading;
	body?: SceneBlock[];
	cast?: string[];
}

export interface ScreenplayBeat {
	id: string;
	title?: string | null;
	text?: string | null;
	beat_type?: string | null;
	status?: string;
	screenplay_scene_id?: string | null;
	screenplay_slugline?: string | null;
}

export interface ScreenplayAct {
	act: number | null;
	label: string;
	beats: ScreenplayBeat[];
}

export interface ScreenplayStory {
	logline?: string | null;
	synopsis?: string | null;
	treatment?: string | null;
	acts?: ScreenplayAct[];
	totals?: { beats?: number };
}

export interface ScreenplayDocument {
	title?: Localized;
	logline?: Localized;
	genre?: string[];
	lang?: string;
	characters?: ScreenplayCharacter[];
	document?: { scenes?: ScreenplayScene[] };
}

/** What kirector returns, and what the snapshot stores. */
export interface ScreenplayPayload {
	document: ScreenplayDocument;
	summary?: { updated_at?: string; scenes?: number; elements?: number };
	story?: ScreenplayStory | null;
	project?: {
		genre?: string | null;
		status?: string | null;
		title?: string | null;
		dialogue_language?: string | null;
	} | null;
}

export interface SceneWithNumber {
	scene: ScreenplayScene;
	no: number;
}

export interface CharacterStats {
	id: string;
	name: string;
	aliases: string[];
	sceneCount: number;
	dialogueCount: number;
}

export interface LocationStats {
	setting: string;
	contexts: string[];
	sceneCount: number;
	firstSceneNo: number;
}

export interface Screenplay {
	title: Localized;
	logline: Localized;
	synopsis: Localized;
	genre: string[];
	lang: string;
	status: string;
	updatedAt: string;
	scenes: SceneWithNumber[];
	characters: ScreenplayCharacter[];
	story: ScreenplayStory | null;
}

export function buildScreenplay(payload: ScreenplayPayload): Screenplay {
	const doc = payload.document;
	const story = payload.story ?? null;
	const lang = doc.lang ?? "en";
	const text = (value: string | null | undefined): Localized =>
		value ? { [lang]: value } : {};
	const scenes = (doc.document?.scenes ?? []).map((scene, index) => ({
		scene,
		no: scene.heading?.no ?? index + 1,
	}));

	return {
		title: doc.title ?? text(payload.project?.title),
		logline: doc.logline ?? text(story?.logline),
		synopsis: text(story?.synopsis),
		genre: doc.genre ?? [],
		lang,
		status: payload.project?.status ?? "",
		updatedAt: payload.summary?.updated_at ?? "",
		scenes,
		characters: doc.characters ?? [],
		story,
	};
}

/** kirector text is localized (`{vi}` or `{en}`); prefer the script's own language. */
export function localize(value: Localized | undefined, lang: string): string {
	if (!value) return "";
	return value[lang] ?? value.vi ?? value.en ?? Object.values(value)[0] ?? "";
}

/** `INT. SETTING - DAY` from a scene heading; empty when it has no parts. */
export function slugline(heading: SceneHeading | undefined): string {
	if (!heading) return "";
	const place = [
		heading.context ? `${heading.context.replace(/\.$/, "")}.` : "",
		heading.setting ?? "",
	]
		.filter(Boolean)
		.join(" ");
	return [place, heading.time ?? ""].filter(Boolean).join(" - ");
}

/** Scenes and dialogue lines per character, most dialogue first. */
export function characterStats(screenplay: Screenplay): CharacterStats[] {
	return screenplay.characters
		.map((character) => {
			let sceneCount = 0;
			let dialogueCount = 0;
			for (const { scene } of screenplay.scenes) {
				if (scene.cast?.includes(character.id)) sceneCount++;
				for (const block of scene.body ?? []) {
					if (block.type === "dialogue" && block.character === character.id) {
						dialogueCount++;
					}
				}
			}
			return {
				id: character.id,
				name: character.name,
				aliases: character.aliases ?? [],
				sceneCount,
				dialogueCount,
			};
		})
		.sort(
			(a, b) =>
				b.dialogueCount - a.dialogueCount ||
				b.sceneCount - a.sceneCount ||
				a.name.localeCompare(b.name),
		);
}

/** Distinct settings from the scene headings, most used first. */
export function locationStats(screenplay: Screenplay): LocationStats[] {
	const bySetting = new Map<string, LocationStats & { contexts: string[] }>();
	for (const { scene, no } of screenplay.scenes) {
		const setting = scene.heading?.setting?.trim();
		if (!setting) continue;
		const entry = bySetting.get(setting) ?? {
			setting,
			contexts: [],
			sceneCount: 0,
			firstSceneNo: no,
		};
		entry.sceneCount++;
		const context = scene.heading?.context;
		if (context && !entry.contexts.includes(context)) {
			entry.contexts.push(context);
		}
		bySetting.set(setting, entry);
	}
	return [...bySetting.values()].sort(
		(a, b) => b.sceneCount - a.sceneCount || a.firstSceneNo - b.firstSceneNo,
	);
}

export function countDialogue(screenplay: Screenplay): number {
	return screenplay.scenes.reduce(
		(total, { scene }) =>
			total +
			(scene.body?.filter((block) => block.type === "dialogue").length ?? 0),
		0,
	);
}

export function countCues(screenplay: Screenplay): number {
	return screenplay.scenes.reduce(
		(total, { scene }) =>
			total +
			(scene.body?.filter((block) => block.type === "character").length ?? 0),
		0,
	);
}
