/** Utilitários de cor (seguros para cliente e servidor): contraste WCAG e conversões HSV. */
export const HEX = /^#[0-9a-f]{6}$/i;
export const INK = "#0a0e13";

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}
export const rgbToHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("").toUpperCase();

export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
/** Branco ou preto, o que tiver mais contraste sobre o fundo dado. */
export const textOn = (bg: string) => (contrast("#FFFFFF", bg) >= contrast(INK, bg) ? "#FFFFFF" : INK);

/** Escurece a cor até ela servir como texto sobre branco (contraste ≥ 4,5). */
export function readableOnWhite(hex: string) {
  let [r, g, b] = hexToRgb(hex);
  let out = hex.toUpperCase();
  for (let i = 0; i < 40 && contrast(out, "#FFFFFF") < 4.5; i++) {
    r *= 0.93; g *= 0.93; b *= 0.93;
    out = rgbToHex(r, g, b);
  }
  return out;
}

export function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return [h, max ? d / max : 0, max];
}
export function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

/** Cor de destaque legível sobre um fundo escuro: usa a própria cor se tiver contraste, senão o dourado da casa. */
export function accentOnTone(accent: string, bg: string) {
  return contrast(accent, bg) >= 4.5 ? accent : "#CFB677";
}
