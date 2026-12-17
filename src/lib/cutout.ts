/**
 * Recorte do fundo da foto, feito inteiramente no navegador (a foto não sai do aparelho para isso).
 * Usa o MediaPipe Selfie Segmentation (licença Apache-2.0), servido pelo próprio site em /mediapipe.
 */
type Segmenter = {
  setOptions(o: { modelSelection: number }): void;
  onResults(cb: (r: { segmentationMask: CanvasImageSource }) => void): void;
  send(i: { image: CanvasImageSource }): Promise<void>;
  close(): Promise<void> | void;
};
declare global { interface Window { SelfieSegmentation?: new (c: { locateFile: (f: string) => string }) => Segmenter } }

const BASE = "/mediapipe/";
let scriptReady: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("sem janela"));
  if (window.SelfieSegmentation) return Promise.resolve();
  scriptReady ??= new Promise<void>((res, rej) => {
    const s = document.createElement("script");
    s.src = `${BASE}selfie_segmentation.js`;
    s.async = true;
    s.onload = () => (window.SelfieSegmentation ? res() : rej(new Error("recorte indisponível")));
    s.onerror = () => { scriptReady = null; rej(new Error("não foi possível carregar o recorte")); };
    document.head.appendChild(s);
  });
  return scriptReady;
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export type CutResult = { blob: Blob; method: "ia" | "fundo-liso" };

async function toCanvas(file: File, max: number) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const W = Math.round(bmp.width * scale), H = Math.round(bmp.height * scale);
  const src = document.createElement("canvas");
  src.width = W; src.height = H;
  src.getContext("2d", { willReadFrequently: true })!.drawImage(bmp, 0, 0, W, H);
  return { src, W, H };
}

const toBlob = (c: HTMLCanvasElement) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("falha ao gerar a imagem"))), "image/webp", 0.92));

/** Caminho 1: inteligência no navegador (MediaPipe). `cpu` força o modo sem placa de vídeo. */
async function cutWithModel(src: HTMLCanvasElement, W: number, H: number, cpu: boolean, timeoutMs: number): Promise<Blob> {
  await loadScript();
  // a biblioteca usa alert() quando não consegue criar o WebGL; transformamos isso em erro
  const realAlert = window.alert;
  let alerted: string | null = null;
  window.alert = (m?: unknown) => { alerted = String(m ?? "alerta"); };
  const seg = new window.SelfieSegmentation!({ locateFile: (f) => `${BASE}${f}` });
  seg.setOptions({ modelSelection: 0, ...(cpu ? { useCpuInference: true } : {}) } as never);
  try {
    const mask = await new Promise<CanvasImageSource>((resolve, reject) => {
      const t = setTimeout(() => reject(new Error("demorou demais")), timeoutMs);
      seg.onResults((r) => { clearTimeout(t); resolve(r.segmentationMask); });
      seg.send({ image: src }).catch((e) => { clearTimeout(t); reject(e); });
    });
    if (alerted) throw new Error(alerted);
    const m = document.createElement("canvas");
    m.width = W; m.height = H;
    const mx = m.getContext("2d", { willReadFrequently: true })!;
    mx.drawImage(mask, 0, 0, W, H);
    const md = mx.getImageData(0, 0, W, H).data;
    const out = src.getContext("2d", { willReadFrequently: true })!;
    const img = out.getImageData(0, 0, W, H);
    let opaque = 0;
    for (let i = 0; i < md.length; i += 4) {
      const a = Math.round(255 * smooth(0.4, 0.8, md[i + 3] / 255));
      img.data[i + 3] = a;
      if (a > 250) opaque++;
    }
    const share = opaque / (W * H);
    if (share < 0.03 || share > 0.97) throw new Error("não encontrei a pessoa na foto");
    out.putImageData(img, 0, 0);
    return await toBlob(src);
  } finally { window.alert = realAlert; try { await seg.close(); } catch { /* ignora */ } }
}

/** Caminho 2: fundo liso (parede, estúdio). Parte das bordas e apaga o que for parecido com a cor do fundo. */
async function cutFlatBackground(src: HTMLCanvasElement, W: number, H: number): Promise<Blob> {
  const ctx = src.getContext("2d", { willReadFrequently: true })!;
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  const px = (x: number, y: number) => (y * W + x) * 4;

  // cor do fundo = mediana dos pixels da borda; precisa ser parecida em toda a borda
  const edge: number[][] = [];
  const step = Math.max(1, Math.floor(Math.min(W, H) / 120));
  for (let x = 0; x < W; x += step) edge.push([x, 0]); // retratos costumam cortar embaixo: usa topo e laterais
  for (let y = 0; y < H; y += step) edge.push([0, y], [W - 1, y]);
  const med = (c: number) => { const v = edge.map(([x, y]) => d[px(x, y) + c]).sort((a, b) => a - b); return v[v.length >> 1]; };
  const bg = [med(0), med(1), med(2)];
  const dist = (i: number) => Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2]);
  const close = edge.filter(([x, y]) => dist(px(x, y)) < 40).length / edge.length;
  if (close < 0.7) throw new Error("o fundo não é liso");

  const TOL = 38;
  const isBg = new Uint8Array(W * H);
  const stack: number[] = [];
  const seed = (x: number, y: number) => { const k = y * W + x; if (!isBg[k] && dist(k * 4) < TOL) { isBg[k] = 1; stack.push(k); } };
  for (let x = 0; x < W; x++) { seed(x, 0); seed(x, H - 1); }
  for (let y = 0; y < H; y++) { seed(0, y); seed(W - 1, y); }
  while (stack.length) {
    const k = stack.pop()!; const x = k % W, y = (k / W) | 0;
    if (x > 0) seed(x - 1, y);
    if (x < W - 1) seed(x + 1, y);
    if (y > 0) seed(x, y - 1);
    if (y < H - 1) seed(x, y + 1);
  }
  let bgCount = 0;
  for (let k = 0; k < isBg.length; k++) bgCount += isBg[k];
  const share = bgCount / (W * H);
  if (share < 0.08 || share > 0.9) throw new Error("não consegui separar o fundo");

  // suaviza a borda: desfoque da máscara (2 passadas de caixa 5x5) e curva de contraste
  const f = new Float32Array(W * H);
  for (let k = 0; k < f.length; k++) f[k] = isBg[k] ? 0 : 1;
  const blur = (src: Float32Array, r: number) => {
    const t = new Float32Array(src.length), o = new Float32Array(src.length);
    for (let y = 0; y < H; y++) { let acc = 0; for (let x = -r; x <= r; x++) acc += src[y * W + Math.min(W - 1, Math.max(0, x))]; for (let x = 0; x < W; x++) { t[y * W + x] = acc / (2 * r + 1); acc += src[y * W + Math.min(W - 1, x + r + 1)] - src[y * W + Math.max(0, x - r)]; } }
    for (let x = 0; x < W; x++) { let acc = 0; for (let y = -r; y <= r; y++) acc += t[Math.min(H - 1, Math.max(0, y)) * W + x]; for (let y = 0; y < H; y++) { o[y * W + x] = acc / (2 * r + 1); acc += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x]; } }
    return o;
  };
  const m = blur(blur(f, 1), 1);
  for (let k = 0; k < m.length; k++) d[k * 4 + 3] = Math.round(255 * smooth(0.25, 0.85, m[k]));
  ctx.putImageData(img, 0, 0);
  return toBlob(src);
}

/** Devolve a imagem só com a pessoa (fundo transparente). `max` = maior lado em pixels. */
export async function cutOutPerson(file: File, max = 1400): Promise<CutResult> {
  const { src, W, H } = await toCanvas(file, max);
  const keep = src.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, W, H);
  const reset = () => src.getContext("2d")!.putImageData(keep, 0, 0);
  const reasons: string[] = [];
  for (const cpu of [false, true]) {
    try { return { blob: await cutWithModel(src, W, H, cpu, cpu ? 45000 : 25000), method: "ia" }; }
    catch (e) { reasons.push(`${cpu ? "ia-cpu" : "ia"}: ${e instanceof Error ? e.message : String(e)}`); reset(); }
  }
  try { return { blob: await cutFlatBackground(src, W, H), method: "fundo-liso" }; }
  catch (e) { reasons.push(`fundo: ${e instanceof Error ? e.message : String(e)}`); }
  console.error("[recorte] falhou:", reasons);
  throw new Error(reasons.join(" | "));
}
