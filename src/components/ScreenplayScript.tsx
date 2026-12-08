import { useEffect, useMemo, useState } from "react";
import {
	localize,
	type SceneBlock,
	type Screenplay,
	slugline,
} from "#/data/screenplays";

/** Screenplay block layout. Indentation shrinks below `md` to keep 375px readable. */
const BLOCK_CLASSES: Record<string, string> = {
	action: "mt-4",
	general: "mt-4",
	other: "mt-4",
	character: "mt-6 ml-[18%] uppercase md:ml-[37%]",
	dialogue: "ml-[10%] w-[86%] md:ml-[25%] md:w-[62%]",
	parenthetical: "ml-[16%] italic md:ml-[31%]",
	shot: "mt-4 uppercase",
	transition: "mt-4 text-right uppercase",
};

const SIZE_KEY = "screenplay:fontSize";

/**
 * Continuous screenplay reader: no scene cards, subtle separators, reading
 * progress, font size and previous/next scene controls. Scene headings carry
 * `id="scene-N"` so `/screenplay/read#scene-12` and the scene index can link
 * straight to one.
 */
export default function ScreenplayScript({
	screenplay,
}: {
	screenplay: Screenplay;
}) {
	const lang = screenplay.lang;
	const [size, setSize] = useState(17);
	const [progress, setProgress] = useState(0);
	const [active, setActive] = useState(0);
	const names = useMemo(
		() =>
			new Map(
				screenplay.characters.map((character) => [
					character.id,
					character.name,
				]),
			),
		[screenplay.characters],
	);

	useEffect(() => {
		const stored = Number(window.localStorage.getItem(SIZE_KEY));
		if (Number.isFinite(stored) && stored >= 14 && stored <= 24)
			setSize(stored);
	}, []);

	useEffect(() => {
		const update = () => {
			const max = document.documentElement.scrollHeight - window.innerHeight;
			setProgress(
				max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0,
			);
			const sections = document.querySelectorAll<HTMLElement>("[data-scene]");
			let current = 0;
			sections.forEach((section, index) => {
				if (section.getBoundingClientRect().top <= 160) current = index;
			});
			setActive(current);
		};
		update();
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", update);
		return () => {
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, []);

	const setFontSize = (next: number) => {
		const value = Math.min(24, Math.max(14, next));
		setSize(value);
		window.localStorage.setItem(SIZE_KEY, String(value));
	};

	const goToScene = (index: number) => {
		const item =
			screenplay.scenes[
				Math.min(Math.max(index, 0), screenplay.scenes.length - 1)
			];
		if (!item) return;
		document
			.getElementById(`scene-${item.no}`)
			?.scrollIntoView({ behavior: "smooth", block: "start" });
	};

	const blockText = (block: SceneBlock): string => {
		if (block.type === "character") {
			return (
				localize(block.text, lang) ||
				(block.character ? (names.get(block.character) ?? "") : "")
			);
		}
		return localize(block.text, lang);
	};

	return (
		<>
			<div className="fixed inset-x-0 top-0 z-[60] h-[3px]" aria-hidden="true">
				<div
					role="progressbar"
					aria-label="Reading progress"
					aria-valuenow={Math.round(progress)}
					aria-valuemin={0}
					aria-valuemax={100}
					className="h-full bg-[var(--accent)] transition-[width] duration-150"
					style={{ width: `${progress}%` }}
				/>
			</div>

			<article
				className="font-script leading-relaxed text-[var(--sea-ink)]"
				style={{ fontSize: `${size}px` }}
			>
				{screenplay.scenes.map(({ scene, no }, index) => (
					<section
						key={scene.id}
						id={`scene-${no}`}
						data-scene={index}
						className="scroll-mt-32 border-t border-[var(--line)] py-10 first:border-0 first:pt-0 sm:py-12"
					>
						<div className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
							<span className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-[var(--accent)]">
								Scene {no}
							</span>
							<h2 className="m-0 text-[1.02em] font-bold uppercase tracking-wide">
								{slugline(scene.heading)}
							</h2>
						</div>
						{scene.body?.map((block, blockIndex) => {
							const text = blockText(block);
							if (!text) return null;
							return (
								<p
									key={block.id ?? blockIndex}
									className={`m-0 whitespace-pre-line ${BLOCK_CLASSES[block.type] ?? BLOCK_CLASSES.action}`}
								>
									{text}
								</p>
							);
						})}
					</section>
				))}
			</article>

			<div className="fixed bottom-4 right-4 z-50 flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface-strong)] px-2 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-md">
				<button
					type="button"
					onClick={() => setFontSize(size - 1)}
					className="rounded-full px-2 py-1 font-mono text-xs text-[var(--sea-ink-soft)] transition hover:text-[var(--accent)]"
					aria-label="Smaller text"
				>
					A−
				</button>
				<span className="w-6 text-center font-mono text-[0.62rem] text-[var(--ink-faint)]">
					{size}
				</span>
				<button
					type="button"
					onClick={() => setFontSize(size + 1)}
					className="rounded-full px-2 py-1 font-mono text-xs text-[var(--sea-ink-soft)] transition hover:text-[var(--accent)]"
					aria-label="Larger text"
				>
					A+
				</button>
				<span className="mx-1 h-4 w-px bg-[var(--line)]" aria-hidden="true" />
				<button
					type="button"
					onClick={() => goToScene(active - 1)}
					disabled={active <= 0}
					className="rounded-full px-2 py-1 text-sm text-[var(--sea-ink-soft)] transition hover:text-[var(--accent)] disabled:opacity-30"
					aria-label="Previous scene"
				>
					↑
				</button>
				<button
					type="button"
					onClick={() => goToScene(active + 1)}
					disabled={active >= screenplay.scenes.length - 1}
					className="rounded-full px-2 py-1 text-sm text-[var(--sea-ink-soft)] transition hover:text-[var(--accent)] disabled:opacity-30"
					aria-label="Next scene"
				>
					↓
				</button>
			</div>
		</>
	);
}
