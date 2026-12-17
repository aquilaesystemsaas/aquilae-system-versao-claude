/**
 * Tamanho mínimo de cada tipo de foto, para a imagem ficar nítida na área onde aparece.
 * "long" = lado maior e "short" = lado menor (vale para foto em pé ou deitada), exceto
 * quando `landscape` exige foto na horizontal (imagem de fundo do topo).
 */
export type PhotoSpec = { key: string; label: string; long: number; short: number; goodW: number; goodH: number; landscape?: boolean };

export const PHOTO_SPECS = {
  imovel: { key: "imovel", label: "Fotos do imóvel", long: 1200, short: 800, goodW: 1600, goodH: 1067 },
  corretor: { key: "corretor", label: "Sua foto", long: 800, short: 600, goodW: 1000, goodH: 1300 },
  fundo: { key: "fundo", label: "Imagem de fundo do topo", long: 1600, short: 700, goodW: 1920, goodH: 1080, landscape: true },
  logo: { key: "logo", label: "Logo", long: 300, short: 80, goodW: 600, goodH: 200 },
  proprietario: { key: "proprietario", label: "Fotos do imóvel", long: 800, short: 600, goodW: 1280, goodH: 960 },
} as const satisfies Record<string, PhotoSpec>;

/** Texto curto para mostrar perto do campo de envio. */
export function specHint(s: PhotoSpec): string {
  const min = s.landscape ? `${s.long}×${s.short} px (foto na horizontal)` : `${s.long}×${s.short} px`;
  return `Tamanho mínimo: ${min}. Ideal: ${s.goodW}×${s.goodH} px ou maior.`;
}

export type PhotoCheck = { ok: true; width: number; height: number } | { ok: false; width: number; height: number; problem: string };

export async function checkPhoto(file: File, s: PhotoSpec): Promise<PhotoCheck> {
  let width = 0, height = 0;
  try {
    const bmp = await createImageBitmap(file);
    width = bmp.width; height = bmp.height; bmp.close?.();
  } catch {
    return { ok: false, width, height, problem: `Não consegui abrir "${file.name}". Use JPG, PNG ou WebP.` };
  }
  const long = Math.max(width, height), short = Math.min(width, height);
  if (s.landscape && width < height) return { ok: false, width, height, problem: `"${file.name}" está na vertical. Para ${s.label.toLowerCase()}, use uma foto na horizontal (mínimo ${s.long}×${s.short} px).` };
  const bad = s.landscape ? width < s.long || height < s.short : long < s.long || short < s.short;
  if (bad) return { ok: false, width, height, problem: `"${file.name}" é pequena demais (${width}×${height} px) e ficaria desfocada. Para ${s.label.toLowerCase()}, o mínimo é ${s.long}×${s.short} px (ideal ${s.goodW}×${s.goodH} px).` };
  return { ok: true, width, height };
}
