// Localiza as imagens de marca na RAIZ do repositório e as publica em /public/brand.
// Roda automaticamente antes de `npm run dev` e `npm run build` (veja package.json).
// Não depende de acentos/espaços no nome: basta o arquivo começar com "logo" ou "emblema".
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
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

async function emitLogo(src) {
  if (!sharp) return copyOnly(src, "logo.png");
  await sharp(src).png().toFile(join(outDir, "logo.png"));
  console.log(`[brand] ${src} -> public/brand/logo.png`);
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
  console.log(`[brand] ${src} -> public/brand/icone.png + emblema.png`);
}

if (logo) await emitLogo(logo);
else console.warn("[brand] Logo não encontrada na raiz (arquivo começando com 'logo'). O site usará o logotipo em texto.");

if (emblem) await emitIcon(emblem);
else console.warn("[brand] Emblema não encontrado na raiz (arquivo começando com 'emblema'). O site ficará sem favicon.");

if (!existsSync(join(outDir, "logo.png"))) console.warn("[brand] public/brand/logo.png ausente.");
