// Localiza as imagens de marca na RAIZ do repositório e as publica em /public/brand.
// Roda automaticamente antes de `npm run dev` e `npm run build` (veja package.json).
// Não depende de acentos/espaços no nome: basta o arquivo começar com "logo" ou "emblema".
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";

const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const files = readdirSync(process.cwd()).filter((f) => /\.(png|webp|jpe?g)$/i.test(f));
const find = (re) => files.find((f) => re.test(norm(f)));

const logo = find(/^logo/);
const emblem = find(/^(emblema|emblem|icone|icon)/);
const outDir = join("public", "brand");
mkdirSync(outDir, { recursive: true });

let sharp = null;
try {
  sharp = (await import("sharp")).default;
} catch {
  // sem sharp: copia somente arquivos PNG, sem redimensionar
}

async function copyOnly(src, name) {
  if (extname(src).toLowerCase() !== ".png") {
    console.warn(`[brand] ${src}: formato não suportado sem sharp; use PNG.`);
    return;
  }
  copyFileSync(src, join(outDir, name));
  console.log(`[brand] ${src} -> ${join(outDir, name)}`);
}

// Dourado frio: a arte original é um dourado quente. Aqui só os pixels dourados mudam de tom (mantendo luz e sombra);
// letras, bordas e transparência continuam como no arquivo original.
const FRIO = [[0, [134, 114, 67]], [0.52, [198, 178, 122]], [1, [239, 228, 192]]];
function goldWeight(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d <= 10 || max !== r) return 0;
  const hue = ((g - b) / d) * 60;
  if (hue <= 18 || hue >= 66) return 0;
  return Math.min(1, Math.max(0, (d / max - 0.1) / 0.18)) * Math.min(1, (d - 10) / 26);
}
async function coolGold(src) {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const lum = (i) => (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
  const hist = new Uint32Array(256); let n = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200 && goldWeight(data[i], data[i + 1], data[i + 2]) > 0.95) { hist[Math.round(lum(i) * 255)]++; n++; }
  const at = (q) => { let c = 0; for (let k = 0; k < 256; k++) { c += hist[k]; if (c >= n * q) return k / 255; } return 1; };
  const lo = at(0.02), hi = Math.max(at(0.98), lo + 0.01);
  for (let i = 0; i < data.length; i += 4) {
    const w = goldWeight(data[i], data[i + 1], data[i + 2]);
    if (!w) continue;
    const t = Math.min(1, Math.max(0, (lum(i) - lo) / (hi - lo)));
    const k = t <= FRIO[1][0] ? 0 : 1, [a, ca] = FRIO[k], [b, cb] = FRIO[k + 1], f = (t - a) / (b - a);
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(data[i + c] * (1 - w) + (ca[c] + (cb[c] - ca[c]) * f) * w);
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

// Versão para fundo claro: as letras brancas viram escuras e o dourado da águia não muda.
async function emitLightLogo(src) {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const ink = [14, 22, 32];
  for (let i = 0; i < data.length; i += 4) {
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const w = Math.min(1, Math.max(0, (0.28 - (max - min) / Math.max(max, 1)) / 0.14)); // 1 = letra, 0 = dourado
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(data[i + c] * (1 - w) + ink[c] * w);
  }
  const light = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  await sharp(await coolGold(light)).png().toFile(join(outDir, "logo-fria-claro.png"));
}

async function emitLogo(src) {
  if (!sharp) { await copyOnly(src, "logo-fria-claro.png"); return copyOnly(src, "logo-fria.png"); }
  // o nome do arquivo mudou junto com a arte (logo-fria) para nenhum aparelho mostrar a versão antiga guardada
  await sharp(await coolGold(src)).png().toFile(join(outDir, "logo-fria.png"));
  await emitLightLogo(src);
  console.log(`[brand] ${src} -> public/brand/logo-fria.png + logo-fria-claro.png`);
}

// Ícone: recorta as margens transparentes do emblema e centraliza em 512x512 com respiro.
async function emitIcon(src) {
  if (!sharp) {
    await copyOnly(src, "icone-frio.png");
    await copyOnly(src, "emblema-frio.png");
    return;
  }
  const trimmed = await coolGold(await sharp(src).trim().png().toBuffer());
  await sharp(trimmed)
    .resize(448, 448, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: 32, bottom: 32, left: 32, right: 32, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(join(outDir, "icone-frio.png"));
  await sharp(trimmed).png().resize({ width: 512, withoutEnlargement: true }).toFile(join(outDir, "emblema-frio.png"));
  // máscara leve da águia (uma cor só) usada como marca d'água no fundo
  const alpha = await sharp(trimmed).ensureAlpha().extractChannel("alpha").toBuffer();
  const { width, height } = await sharp(trimmed).metadata();
  await sharp({ create: { width, height, channels: 3, background: "#000" } }).joinChannel(alpha).png({ palette: true, colours: 32 }).toFile(join(outDir, "emblema-marca.png"));
  console.log(`[brand] ${src} -> public/brand/icone-frio.png + emblema-frio.png`);

  // Ícones do aplicativo instalável (PWA): emblema dourado sobre o escuro frio da marca.
  const ink = { r: 11, g: 16, b: 23, alpha: 1 };
  const onInk = async (size, ratio, name) => {
    const inner = Math.round(size * ratio);
    const emb = await sharp(trimmed).resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    await sharp({ create: { width: size, height: size, channels: 4, background: ink } }).composite([{ input: emb, gravity: "centre" }]).png().toFile(join(outDir, name));
  };
  await onInk(192, 0.72, "app-192.png");
  await onInk(512, 0.72, "app-512.png");
  await onInk(512, 0.56, "app-maskable-512.png"); // zona segura para ícones adaptativos do Android
  await onInk(180, 0.72, "app-apple-180.png");
  // ícone pequeno da barra do Android: só a silhueta branca
  const sil = await sharp(trimmed).ensureAlpha().resize(80, 80, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).extractChannel("alpha").toBuffer();
  await sharp({ create: { width: 80, height: 80, channels: 3, background: "#fff" } }).joinChannel(sil).extend({ top: 8, bottom: 8, left: 8, right: 8, background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toFile(join(outDir, "aviso-96.png"));
  console.log("[brand] ícones do app (app-*.png) gerados");
}

if (logo) await emitLogo(logo);
else console.warn("[brand] Logo não encontrada na raiz (arquivo começando com 'logo'). O site usará o logotipo em texto.");

if (emblem) await emitIcon(emblem);
else console.warn("[brand] Emblema não encontrado na raiz (arquivo começando com 'emblema'). O site ficará sem favicon.");

if (!existsSync(join(outDir, "logo-fria.png"))) console.warn("[brand] public/brand/logo-fria.png ausente.");

// Recorte de fundo da foto (roda no navegador do corretor; arquivos servidos pelo próprio site, licença Apache-2.0)
try {
  const src = join(process.cwd(), "node_modules", "@mediapipe", "selfie_segmentation");
  const dst = join(process.cwd(), "public", "mediapipe");
  mkdirSync(dst, { recursive: true });
  for (const f of ["selfie_segmentation.js", "selfie_segmentation.binarypb", "selfie_segmentation.tflite", "selfie_segmentation_solution_simd_wasm_bin.js", "selfie_segmentation_solution_simd_wasm_bin.wasm", "selfie_segmentation_solution_wasm_bin.js", "selfie_segmentation_solution_wasm_bin.wasm"]) cpSync(join(src, f), join(dst, f));
  console.log("[brand] arquivos do recorte de foto copiados para public/mediapipe");
} catch (e) { console.warn("[brand] recorte de foto indisponível (@mediapipe/selfie_segmentation não instalado):", e.message); }
