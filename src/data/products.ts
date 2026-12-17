export interface Product {
	id: string;
	icon: string;
	tags: string[];
	links: { label: string; href: string }[];
	/** Live product URL, shown as "Live Demo" on the projects index. */
	demo?: string;
	status: "active" | "hackathon" | "open-source";
	/** Original idea credit; `href` links the person's site when known. */
	ideaBy?: { name: string; href?: string };
}

export const products: Product[] = [
	{
		id: "opensen",
		icon: "🗣️",
		demo: "https://opensen.taquangkhoi.com/?utm_source=taquangkhoi.com",
		tags: ["AI", "Language Learning", "React", "PWA"],
		links: [
			{
				label: "Website",
				href: "https://opensen.taquangkhoi.com/?utm_source=taquangkhoi.com",
			},
			{
				label: "Inspiration Video",
				href: "https://www.youtube.com/watch?v=nRouJO5Dhjw",
			},
		],
		status: "active",
	},
	{
		id: "yt-hunter",
		icon: "🎬",
		tags: ["YouTube", "Browser Extension", "Mobile", "Open Source"],
		links: [
			{
				label: "TranscriptAPI",
				href: "https://transcriptapi.com",
			},
		],
		status: "open-source",
	},
	{
		id: "kon",
		icon: "💬",
		demo: "https://kon.starquagroup.com/?utm_source=taquangkhoi.com",
		tags: ["AI Agents", "Zalo", "Messaging", "Cloudflare Workers"],
		links: [
			{
				label: "Website",
				href: "https://kon.starquagroup.com/?utm_source=taquangkhoi.com",
			},
		],
		status: "active",
	},
	{
		id: "the-last-harvest",
		icon: "🕯️",
		demo: "https://the-last-harvest.taquangkhoi.com/?utm_source=taquangkhoi.com",
		tags: ["Bevy", "Rust", "WASM", "Procedural", "Pixel Horror"],
		links: [
			{
				label: "Play in Browser",
				href: "https://the-last-harvest.taquangkhoi.com/?utm_source=taquangkhoi.com",
			},
			{
				label: "Source Code",
				href: "https://github.com/KeiosStarqua/the-last-harvest",
			},
		],
		status: "active",
		ideaBy: { name: "Do Nguyen", href: "https://donguyen.taquangkhoi.com/" },
	},
	{
		id: "unludix",
		icon: "🕹️",
		demo: "https://unludix.taquangkhoi.com/?utm_source=taquangkhoi.com",
		tags: [
			"Cloud Arcade",
			"Open Source Games",
			"WebAssembly",
			"TanStack Start",
			"Cloudflare",
		],
		links: [
			{
				label: "Website",
				href: "https://unludix.taquangkhoi.com/?utm_source=taquangkhoi.com",
			},
			{
				label: "Play OpenTTD",
				href: "https://unludix.taquangkhoi.com/play/openttd?utm_source=taquangkhoi.com",
			},
		],
		status: "active",
	},
	{
		id: "open-farm",
		icon: "🌾",
		demo: "https://openfarmgroup.com/?utm_source=taquangkhoi.com",
		tags: ["Sui", "AI", "Walrus", "zkLogin", "Next.js", "AgriTech"],
		links: [
			{
				label: "Website",
				href: "https://openfarmgroup.com/?utm_source=taquangkhoi.com",
			},
			{
				label: "Devpost",
				href: "https://devpost.com/software/open-farm-sui",
			},
			{
				label: "Follow on X",
				href: "https://x.com/OpenFarmSUI",
			},
			{
				label: "Demo Video",
				href: "https://www.youtube.com/watch?v=ROXPz9D5m_4",
			},
		],
		status: "hackathon",
		ideaBy: { name: "Henry Nguyen" },
	},
	{
		id: "hackrack",
		icon: "🏅",
		demo: "https://hackrack.taquangkhoi.com/?utm_source=taquangkhoi.com",
		tags: ["3D Printing", "CAD", "SolidCraft", "TanStack Start", "Cloudflare"],
		links: [
			{
				label: "Website",
				href: "https://hackrack.taquangkhoi.com/?utm_source=taquangkhoi.com",
			},
		],
		status: "active",
	},
];

export function getProduct(id: string): Product | undefined {
	return products.find((p) => p.id === id);
}
