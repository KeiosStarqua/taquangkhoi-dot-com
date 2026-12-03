import type { EntityRecord } from "../types/entity";

const KON_URL = "https://kon.starquagroup.com/?utm_source=taquangkhoi.com";

/**
 * Entity registry. Add a record here and a matching `entities.<id>` block
 * in both locale catalogs to make `<EntityPreview entity="<id>">` available.
 */
export const entities = {
	kon: {
		type: "company",
		logo: {
			kind: "image",
			src: "https://kon.starquagroup.com/logo.png",
		},
		statusTone: "live",
		target: { kind: "product", productId: "kon" },
		externalUrl: KON_URL,
	},
	"true-technology": {
		type: "experience",
		logo: { kind: "truetech" },
		statusTone: "past",
		target: { kind: "experience", hash: "truetech" },
	},
} as const satisfies Record<string, EntityRecord>;

export type EntityId = keyof typeof entities;
