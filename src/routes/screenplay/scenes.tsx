import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { localize, slugline } from "#/data/screenplays";
import { getScreenplay } from "#/lib/screenplay-api";

export const Route = createFileRoute("/screenplay/scenes")({
	loader: async () => {
		const { screenplay } = await getScreenplay();
		if (!screenplay) throw notFound();
		return { screenplay };
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: loaderData
					? `${localize(loaderData.screenplay.title, loaderData.screenplay.lang)} — Scene Index`
					: "Scene Index",
			},
		],
	}),
	component: SceneIndex,
});

function SceneIndex() {
	const { screenplay } = Route.useLoaderData();
	const lang = screenplay.lang;

	// kirector groups scenes by act only when the project has story beats.
	const actByScene = new Map<string, string>();
	for (const act of screenplay.story?.acts ?? []) {
		const label = act.act ? `Act ${act.act}` : act.label;
		for (const beat of act.beats) {
			if (beat.screenplay_scene_id)
				actByScene.set(beat.screenplay_scene_id, label);
		}
	}

	return (
		<main className="mx-auto max-w-4xl px-4 pb-24 pt-8 sm:px-6">
			<header className="mb-8 border-b border-[var(--line)] pb-6">
				<p className="island-kicker">
					<span className="kicker-mark">/</span> scene index
				</p>
				<h1 className="display-title mt-2 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
					Scene Index
				</h1>
				<p className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-[var(--ink-faint)]">
					{screenplay.scenes.length} scenes
				</p>
			</header>

			<ol className="m-0 list-none space-y-1 p-0">
				{screenplay.scenes.map(({ scene, no }) => {
					const act = actByScene.get(scene.id);
					return (
						<li key={scene.id}>
							<Link
								to="/screenplay/read"
								hash={`scene-${no}`}
								className="group flex gap-4 rounded-xl px-3 py-4 no-underline transition hover:bg-[var(--chip-bg)]"
							>
								<span className="mt-0.5 w-8 shrink-0 text-right font-mono text-xs text-[var(--accent)]">
									{no}
								</span>
								<span className="min-w-0">
									<span className="font-script text-sm font-bold uppercase tracking-wide text-[var(--sea-ink)]">
										{slugline(scene.heading)}
									</span>
									{act ? (
										<span className="ml-2 font-mono text-[0.58rem] uppercase tracking-wider text-[var(--ink-faint)]">
											{act}
										</span>
									) : null}
									{scene.heading?.desc ? (
										<span className="mt-1 block text-sm leading-6 text-[var(--sea-ink-soft)]">
											{localize(scene.heading.desc, lang)}
										</span>
									) : null}
								</span>
							</Link>
						</li>
					);
				})}
			</ol>
		</main>
	);
}
