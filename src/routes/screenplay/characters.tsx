import { createFileRoute, notFound } from "@tanstack/react-router";
import { characterStats, localize } from "#/data/screenplays";
import { getScreenplay } from "#/lib/screenplay-api";

export const Route = createFileRoute("/screenplay/characters")({
	loader: async () => {
		const { screenplay } = await getScreenplay();
		if (!screenplay) throw notFound();
		return { screenplay };
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: loaderData
					? `${localize(loaderData.screenplay.title, loaderData.screenplay.lang)} — Characters`
					: "Characters",
			},
		],
	}),
	component: CharactersPage,
});

function CharactersPage() {
	const { screenplay } = Route.useLoaderData();
	const characters = characterStats(screenplay);

	return (
		<main className="mx-auto max-w-4xl px-4 pb-24 pt-8 sm:px-6">
			<header className="mb-8 border-b border-[var(--line)] pb-6">
				<p className="island-kicker">
					<span className="kicker-mark">/</span> characters
				</p>
				<h1 className="display-title mt-2 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
					Characters
				</h1>
				<p className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-[var(--ink-faint)]">
					{characters.length} characters · {screenplay.scenes.length} scenes
				</p>
			</header>

			<div className="grid gap-3 sm:grid-cols-2">
				{characters.map((character) => (
					<article key={character.id} className="island-shell p-5">
						<h2 className="m-0 text-base font-semibold uppercase tracking-wide text-[var(--sea-ink)]">
							{character.name}
						</h2>
						{character.aliases.length > 0 ? (
							<p className="mt-1 text-xs text-[var(--ink-faint)]">
								also: {character.aliases.join(" · ")}
							</p>
						) : null}
						<p className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[var(--sea-ink-soft)]">
							{character.sceneCount} scenes · {character.dialogueCount} dialogue
							lines
						</p>
					</article>
				))}
			</div>
		</main>
	);
}
