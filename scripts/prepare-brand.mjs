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

// Versão para fundo claro: as letras brancas viram escuras e o dourado da águia não muda.
async function emitLightLogo(src) {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const ink = [18, 24, 33];
  for (let i = 0; i < data.length; i += 4) {
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const w = Math.min(1, Math.max(0, (0.28 - (max - min) / Math.max(max, 1)) / 0.14)); // 1 = letra, 0 = dourado
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(data[i + c] * (1 - w) + ink[c] * w);
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile(join(outDir, "logo-claro.png"));
}

async function emitLogo(src) {
  if (!sharp) { await copyOnly(src, "logo-claro.png"); return copyOnly(src, "logo.png"); }
  await sharp(src).png().toFile(join(outDir, "logo.png"));
  await emitLightLogo(src);
  console.log(`[brand] ${src} -> public/brand/logo.png + logo-claro.png`);
}

// Ícone: recorta as margens transparentes do emblema e centraliza em 512x512 com respiro.
async function emitIcon(src) {
  if (!sharp) {
    await copyOnly(src, "icone.png");
    await copyOnly(src, "emblema.png");
    return;
  }
  const trimmed = await sharp(src).trim().png().toBuffer();
  await sharp(trimmed)
    .resize(448, 448, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: 32, bottom: 32, left: 32, right: 32, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(join(outDir, "icone.png"));
  await sharp(trimmed).png().toFile(join(outDir, "emblema.png"));
  // máscara leve da águia (uma cor só) usada como marca d'água no fundo
  const alpha = await sharp(trimmed).ensureAlpha().extractChannel("alpha").toBuffer();
  const { width, height } = await sharp(trimmed).metadata();
  await sharp({ create: { width, height, channels: 3, background: "#000" } }).joinChannel(alpha).png({ palette: true, colours: 32 }).toFile(join(outDir, "emblema-marca.png"));
  console.log(`[brand] ${src} -> public/brand/icone.png + emblema.png`);

  // Ícones do aplicativo instalável (PWA): emblema dourado sobre fundo preto.
  const ink = { r: 12, g: 13, b: 14, alpha: 1 };
  const onInk = async (size, ratio, name) => {
    const inner = Math.round(size * ratio);
    const emb = await sharp(trimmed).resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    await sharp({ create: { width: size, height: size, channels: 4, background: ink } }).composite([{ input: emb, gravity: "centre" }]).png().toFile(join(outDir, name));
  };
  await onInk(192, 0.72, "pwa-192.png");
  await onInk(512, 0.72, "pwa-512.png");
  await onInk(512, 0.56, "pwa-maskable-512.png"); // zona segura para ícones adaptativos do Android
  await onInk(180, 0.72, "apple-touch-icon.png");
  // ícone pequeno da barra do Android: só a silhueta branca
  const sil = await sharp(trimmed).ensureAlpha().resize(80, 80, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).extractChannel("alpha").toBuffer();
  await sharp({ create: { width: 80, height: 80, channels: 3, background: "#fff" } }).joinChannel(sil).extend({ top: 8, bottom: 8, left: 8, right: 8, background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toFile(join(outDir, "aviso-96.png"));
  console.log("[brand] ícones do app (pwa-*.png, apple-touch-icon.png) gerados");
}

if (logo) await emitLogo(logo);
else console.warn("[brand] Logo não encontrada na raiz (arquivo começando com 'logo'). O site usará o logotipo em texto.");

if (emblem) await emitIcon(emblem);
else console.warn("[brand] Emblema não encontrado na raiz (arquivo começando com 'emblema'). O site ficará sem favicon.");

if (!existsSync(join(outDir, "logo.png"))) console.warn("[brand] public/brand/logo.png ausente.");

// Recorte de fundo da foto (roda no navegador do corretor; arquivos servidos pelo próprio site, licença Apache-2.0)
try {
  const src = join(process.cwd(), "node_modules", "@mediapipe", "selfie_segmentation");
  const dst = join(process.cwd(), "public", "mediapipe");
  mkdirSync(dst, { recursive: true });
  for (const f of ["selfie_segmentation.js", "selfie_segmentation.binarypb", "selfie_segmentation.tflite", "selfie_segmentation_solution_simd_wasm_bin.js", "selfie_segmentation_solution_simd_wasm_bin.wasm", "selfie_segmentation_solution_wasm_bin.js", "selfie_segmentation_solution_wasm_bin.wasm"]) cpSync(join(src, f), join(dst, f));
  console.log("[brand] arquivos do recorte de foto copiados para public/mediapipe");
} catch (e) { console.warn("[brand] recorte de foto indisponível (@mediapipe/selfie_segmentation não instalado):", e.message); }
