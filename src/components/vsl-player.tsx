"use client";
import { useRef, useState } from "react";

/** Vídeo de apresentação da Aquilae. Só baixa o vídeo quando a pessoa aperta play e nunca toca sozinho. */
export function VslPlayer() {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  function play() {
    const v = ref.current;
    if (!v) return;
    setStarted(true);
    v.controls = true;
    void v.play();
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-gold/30 bg-black shadow-[0_24px_60px_-36px_rgba(0,0,0,0.55)]" style={{ aspectRatio: "16 / 9" }}>
      <video
        ref={ref}
        className="h-full w-full"
        preload="none"
        playsInline
        poster="/vsl/aquilae-vsl-capa.jpg"
        onEnded={() => { setStarted(false); if (ref.current) { ref.current.controls = false; ref.current.currentTime = 0; } }}
      >
        <source src="/vsl/aquilae-vsl.mp4" type="video/mp4" />
        Seu navegador não reproduz vídeo.
      </video>
      {!started && (
        <button
          type="button"
          onClick={play}
          aria-label="Assistir ao vídeo de apresentação da Aquilae"
          className="group absolute inset-0 flex items-center justify-center bg-black/10 transition hover:bg-black/0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold text-ink shadow-[0_0_0_6px_rgba(207,182,119,0.22)] sm:shadow-[0_0_0_10px_rgba(207,182,119,0.22)] transition group-hover:scale-105 group-hover:bg-gold-light sm:h-24 sm:w-24">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6 sm:ml-1 sm:h-10 sm:w-10" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
          </span>
          <span className="absolute bottom-2 left-0 right-0 text-center text-[11px] font-medium tracking-wide text-paper/80 sm:bottom-6 sm:text-sm">1 min 50 s · com som</span>
        </button>
      )}
    </div>
  );
}
