import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { localize, locationStats } from "#/data/screenplays";
import { getScreenplay } from "#/lib/screenplay-api";

export const Route = createFileRoute("/screenplay/locations")({
	loader: async () => {
		const { screenplay } = await getScreenplay();
		if (!screenplay) throw notFound();
		return { screenplay };
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: loaderData
					? `${localize(loaderData.screenplay.title, loaderData.screenplay.lang)} — Locations`
					: "Locations",
			},
		],
	}),
	component: LocationsPage,
});

function LocationsPage() {
	const { screenplay } = Route.useLoaderData();
	const locations = locationStats(screenplay);

	return (
		<main className="mx-auto max-w-4xl px-4 pb-24 pt-8 sm:px-6">
			<header className="mb-8 border-b border-[var(--line)] pb-6">
				<p className="island-kicker">
					<span className="kicker-mark">/</span> locations
				</p>
				<h1 className="display-title mt-2 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
					Locations
				</h1>
				<p className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-[var(--ink-faint)]">
					{locations.length} settings · {screenplay.scenes.length} scenes
				</p>
			</header>

			<ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
				{locations.map((location) => (
					<li key={location.setting}>
						<Link
							to="/screenplay/read"
							hash={`scene-${location.firstSceneNo}`}
							className="island-shell feature-card flex h-full flex-col justify-between p-5 no-underline"
						>
							<div>
								<h2 className="m-0 text-sm font-semibold uppercase tracking-wide text-[var(--sea-ink)]">
									{location.setting}
								</h2>
								<p className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[var(--sea-ink-soft)]">
									{location.contexts.join("/")} · {location.sceneCount} scenes
								</p>
							</div>
							<p className="mt-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[var(--accent)]">
								first seen · scene {location.firstSceneNo} →
							</p>
						</Link>
					</li>
				))}
			</ul>
		</main>
	);
}
