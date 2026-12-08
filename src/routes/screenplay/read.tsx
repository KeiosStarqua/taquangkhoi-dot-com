import { createFileRoute, notFound } from "@tanstack/react-router";
import ScreenplayScript from "#/components/ScreenplayScript";
import { localize } from "#/data/screenplays";
import { getScreenplay } from "#/lib/screenplay-api";

export const Route = createFileRoute("/screenplay/read")({
	loader: async () => {
		const { screenplay } = await getScreenplay();
		if (!screenplay) throw notFound();
		return { screenplay };
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: loaderData
					? `${localize(loaderData.screenplay.title, loaderData.screenplay.lang)} — Read Screenplay`
					: "Read Screenplay",
			},
		],
	}),
	component: ScreenplayReader,
});

function ScreenplayReader() {
	const { screenplay } = Route.useLoaderData();
	const lang = screenplay.lang;

	return (
		<main className="mx-auto max-w-3xl px-4 pb-28 pt-8 sm:px-6">
			<header className="mb-10 border-b border-[var(--line)] pb-6">
				<p className="island-kicker">
					<span className="kicker-mark">/</span> screenplay
				</p>
				<h1 className="display-title mt-2 text-3xl font-bold leading-tight text-[var(--sea-ink)] sm:text-4xl">
					{localize(screenplay.title, lang)}
				</h1>
				<p className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-[var(--ink-faint)]">
					{screenplay.scenes.length} scenes · updated{" "}
					{screenplay.updatedAt.slice(0, 10)}
				</p>
			</header>

			<ScreenplayScript screenplay={screenplay} />
		</main>
	);
}
