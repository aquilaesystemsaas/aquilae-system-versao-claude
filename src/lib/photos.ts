import { imageUrl } from "@/lib/properties";

export type Img = { storage_path: string; is_cover: boolean; position?: number | null };

/** Foto de capa (ou a primeira) de um imóvel vindo com property_images embutido. */
export function coverOf(images: unknown): string | null {
  const list = (Array.isArray(images) ? images : []) as Img[];
  const best = [...list].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || (a.position ?? 0) - (b.position ?? 0))[0];
  return best ? imageUrl(best.storage_path) : null;
}
export const IMG = "images:property_images(storage_path, is_cover, position)";
