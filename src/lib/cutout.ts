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

/** Devolve a imagem só com a pessoa (fundo transparente). `max` = maior lado em pixels. */
export async function cutOutPerson(file: File, max = 1400): Promise<Blob> {
  await loadScript();
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const W = Math.round(bmp.width * scale), H = Math.round(bmp.height * scale);
  const src = document.createElement("canvas");
  src.width = W; src.height = H;
  src.getContext("2d")!.drawImage(bmp, 0, 0, W, H);

  const seg = new window.SelfieSegmentation!({ locateFile: (f) => `${BASE}${f}` });
  seg.setOptions({ modelSelection: 0 });
  try {
    const mask = await new Promise<CanvasImageSource>((resolve, reject) => {
      const t = setTimeout(() => reject(new Error("tempo esgotado")), 60000);
      seg.onResults((r) => { clearTimeout(t); resolve(r.segmentationMask); });
      seg.send({ image: src }).catch((e) => { clearTimeout(t); reject(e); });
    });
    const m = document.createElement("canvas");
    m.width = W; m.height = H;
    const mx = m.getContext("2d", { willReadFrequently: true })!;
    mx.drawImage(mask, 0, 0, W, H);
    const md = mx.getImageData(0, 0, W, H).data;
    const out = src.getContext("2d", { willReadFrequently: true })!;
    const img = out.getImageData(0, 0, W, H);
    for (let i = 0; i < md.length; i += 4) {
      // a máscara vem no canal alfa; aperta as bordas para tirar o "halo" do fundo antigo
      img.data[i + 3] = Math.round(255 * smooth(0.4, 0.8, md[i + 3] / 255));
    }
    out.putImageData(img, 0, 0);
    return await new Promise<Blob>((res, rej) => src.toBlob((b) => (b ? res(b) : rej(new Error("falha"))), "image/webp", 0.92));
  } finally { try { await seg.close(); } catch { /* ignora */ } }
}
