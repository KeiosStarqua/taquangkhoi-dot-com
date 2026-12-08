import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
	characterStats,
	countCues,
	countDialogue,
	localize,
	locationStats,
} from "#/data/screenplays";
import { getScreenplay } from "#/lib/screenplay-api";

export const Route = createFileRoute("/screenplay/")({
	loader: async () => {
		const { screenplay, source } = await getScreenplay();
		if (!screenplay) throw notFound();
		return { screenplay, source };
	},
	head: ({ loaderData }) => {
		const title = loaderData
			? `${localize(loaderData.screenplay.title, loaderData.screenplay.lang)} — Screenplay`
			: "Screenplay";
		return {
			meta: [
				{ title },
				{ property: "og:title", content: title },
				{
					name: "description",
					content: loaderData
						? localize(
								loaderData.screenplay.logline,
								loaderData.screenplay.lang,
							)
						: "",
				},
			],
		};
	},
	component: ScreenplayOverview,
});

function ScreenplayOverview() {
	const { screenplay } = Route.useLoaderData();
	const lang = screenplay.lang;
	const title = localize(screenplay.title, lang);
	const characters = characterStats(screenplay);
	const locations = locationStats(screenplay);
	const acts = (screenplay.story?.acts ?? []).filter(
		(act) => act.beats.length > 0,
	);

	return (
		<main className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6">
			<section className="grid gap-8 lg:grid-cols-[280px_1fr] lg:items-start lg:gap-12">
				<div className="relative mx-auto hidden w-full max-w-[280px] overflow-hidden rounded-2xl border border-[var(--line)] bg-[radial-gradient(120%_90%_at_15%_0%,rgba(62,232,196,0.22),transparent_45%),radial-gradient(120%_100%_at_85%_100%,rgba(20,90,120,0.35),transparent_55%),#071116] shadow-[0_24px_60px_rgba(0,0,0,0.35)] lg:sticky lg:top-28 lg:block">
					<div className="flex aspect-[3/4] flex-col justify-between p-6">
						<p className="font-mono text-[0.58rem] uppercase tracking-[0.32em] text-[var(--accent)]">
							Screenplay
						</p>
						<div>
							<p className="display-title text-2xl leading-tight text-white">
								{title}
							</p>
							<p className="mt-3 font-mono text-[0.6rem] uppercase tracking-[0.24em] text-white/50">
								Unlisted · {lang}
							</p>
						</div>
					</div>
				</div>

				<div className="min-w-0">
					<p className="island-kicker">
						<span className="kicker-mark">/</span> screenplay · unlisted
					</p>
					<h1 className="display-title mt-3 text-4xl font-bold leading-[1.05] text-[var(--sea-ink)] sm:text-5xl lg:text-6xl">
						{title}
					</h1>
					<p className="mt-5 max-w-2xl text-base leading-7 text-[var(--sea-ink-soft)] sm:text-lg sm:leading-8">
						{localize(screenplay.logline, lang)}
					</p>

					<div className="mt-5 flex flex-wrap gap-2">
						{screenplay.genre.map((genre) => (
							<span key={genre} className="chip">
								{genre}
							</span>
						))}
						<span className="chip">{screenplay.status}</span>
					</div>

					<div className="mt-7 flex flex-wrap items-center gap-3">
						<Link to="/screenplay/read" className="btn-primary">
							Read Screenplay <span aria-hidden="true">→</span>
						</Link>
						<Link to="/screenplay/scenes" className="btn-ghost">
							Scene Index
						</Link>
					</div>

					<p className="mt-6 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
						{screenplay.scenes.length} scenes · {countCues(screenplay)} cues ·{" "}
						{countDialogue(screenplay)} dialogue lines · updated{" "}
						{screenplay.updatedAt.slice(0, 10)}
					</p>
				</div>
			</section>

			{synopsisText(screenplay.synopsis, lang) ? (
				<section className="island-shell mt-10 p-6 sm:p-8">
					<h2 className="island-kicker mb-4">
						<span className="kicker-mark">/</span> synopsis
					</h2>
					<p className="m-0 max-w-4xl text-base leading-7 text-[var(--sea-ink-soft)] sm:text-[1.05rem] sm:leading-8">
						{synopsisText(screenplay.synopsis, lang)}
					</p>
				</section>
			) : null}

			{acts.length > 0 ? (
				<section className="mt-10">
					<h2 className="island-kicker mb-4">
						<span className="kicker-mark">/</span> storyline
					</h2>
					<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
						{acts.map((act) => (
							<div
								key={act.act ?? act.label}
								className="island-shell p-5 sm:p-6"
							>
								<p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-[var(--accent)]">
									{act.act ? `Act ${act.act}` : act.label}
								</p>
								<ul className="mt-3 space-y-3">
									{act.beats.map((beat) => (
										<li key={beat.id}>
											<p className="text-sm font-semibold text-[var(--sea-ink)]">
												{beat.title}
											</p>
											{beat.text ? (
												<p className="mt-1 text-sm leading-6 text-[var(--sea-ink-soft)]">
													{beat.text}
												</p>
											) : null}
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
				</section>
			) : null}

			<section className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
				<Stat label="Scenes" value={screenplay.scenes.length} />
				<Stat label="Dialogue" value={countDialogue(screenplay)} />
				<Stat label="Characters" value={characters.length} />
				<Stat label="Locations" value={locations.length} />
			</section>

			<section className="mt-10">
				<div className="flex items-baseline justify-between gap-4">
					<h2 className="island-kicker">
						<span className="kicker-mark">/</span> characters
					</h2>
					<Link
						to="/screenplay/characters"
						className="font-mono text-xs text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--accent)]"
					>
						all characters →
					</Link>
				</div>
				<div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{characters.slice(0, 6).map((character) => (
						<div key={character.id} className="island-shell p-4">
							<p className="text-sm font-semibold uppercase tracking-wide text-[var(--sea-ink)]">
								{character.name}
							</p>
							{character.aliases.length > 0 ? (
								<p className="mt-1 text-xs text-[var(--ink-faint)]">
									{character.aliases.join(" · ")}
								</p>
							) : null}
							<p className="mt-2 font-mono text-[0.62rem] uppercase tracking-wider text-[var(--sea-ink-soft)]">
								{character.sceneCount} scenes · {character.dialogueCount} lines
							</p>
						</div>
					))}
				</div>
			</section>

			<section className="mt-10">
				<div className="flex items-baseline justify-between gap-4">
					<h2 className="island-kicker">
						<span className="kicker-mark">/</span> locations
					</h2>
					<Link
						to="/screenplay/locations"
						className="font-mono text-xs text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--accent)]"
					>
						all locations →
					</Link>
				</div>
				<div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{locations.slice(0, 6).map((location) => (
						<div key={location.setting} className="island-shell p-4">
							<p className="text-sm font-semibold uppercase tracking-wide text-[var(--sea-ink)]">
								{location.setting}
							</p>
							<p className="mt-2 font-mono text-[0.62rem] uppercase tracking-wider text-[var(--sea-ink-soft)]">
								{location.contexts.join("/")} · {location.sceneCount} scenes
							</p>
						</div>
					))}
				</div>
			</section>
		</main>
	);
}

function Stat({ label, value }: { label: string; value: number }) {
	return (
		<div className="island-shell p-4 text-center">
			<p className="display-title text-3xl text-[var(--sea-ink)]">{value}</p>
			<p className="mt-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-[var(--ink-faint)]">
				{label}
			</p>
		</div>
	);
}

function synopsisText(
	synopsis: Record<string, string> | undefined,
	lang: string,
): string {
	return localize(synopsis, lang);
}
