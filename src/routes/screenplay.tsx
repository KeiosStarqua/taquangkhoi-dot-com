import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import ThemeToggle from "#/components/ThemeToggle";

const TABS = [
	{ to: "/screenplay", label: "Overview", exact: true },
	{ to: "/screenplay/read", label: "Screenplay", exact: false },
	{ to: "/screenplay/scenes", label: "Scene Index", exact: false },
	{ to: "/screenplay/characters", label: "Characters", exact: false },
	{ to: "/screenplay/locations", label: "Locations", exact: false },
] as const;

/**
 * Cinematic shell for every `/screenplay` page: portfolio header, footer and
 * grid background are hidden (`__root.tsx`), these tabs replace the site nav.
 * The whole tree stays unlisted (noindex) and is not in the sitemap.
 */
export const Route = createFileRoute("/screenplay")({
	head: () => ({
		meta: [{ name: "robots", content: "noindex, nofollow" }],
	}),
	component: ScreenplayLayout,
});

function ScreenplayLayout() {
	return (
		<div className="min-h-screen bg-[var(--bg-base)] text-[var(--sea-ink)]">
			<header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--surface-strong)] backdrop-blur-md">
				<div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
					<Link to="/screenplay" className="brand shrink-0">
						<span className="brand-underscore">_</span>TQK
						<span className="brand-cursor" aria-hidden="true" />
					</Link>

					<nav
						className="ml-auto hidden items-center gap-1 md:flex"
						aria-label="Screenplay sections"
					>
						{TABS.map((tab) => (
							<Link
								key={tab.to}
								to={tab.to}
								activeOptions={{ exact: tab.exact }}
								className="rounded-full px-3 py-1.5 text-sm text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
								activeProps={{
									className:
										"rounded-full bg-[var(--chip-bg)] px-3 py-1.5 text-sm text-[var(--accent)]",
								}}
							>
								{tab.label}
							</Link>
						))}
					</nav>

					<div className="ml-auto flex items-center gap-2 md:ml-0">
						<ThemeToggle />
					</div>
				</div>

				<nav
					className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden"
					aria-label="Screenplay sections"
				>
					{TABS.map((tab) => (
						<Link
							key={tab.to}
							to={tab.to}
							activeOptions={{ exact: tab.exact }}
							className="shrink-0 rounded-full px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-wider text-[var(--sea-ink-soft)]"
							activeProps={{
								className:
									"shrink-0 rounded-full bg-[var(--chip-bg)] px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-wider text-[var(--accent)]",
							}}
						>
							{tab.label}
						</Link>
					))}
				</nav>
			</header>

			<Outlet />
		</div>
	);
}
