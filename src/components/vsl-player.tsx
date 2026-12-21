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
    <div className="relative overflow-hidden rounded-2xl border border-gold/30 bg-black shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]" style={{ aspectRatio: "16 / 9" }}>
      <video
        ref={ref}
        className="h-full w-full"
        preload="none"
        playsInline
        poster="/vsl/aquilae-vsl-poster.jpg"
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
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gold text-ink shadow-[0_0_0_10px_rgba(207,182,119,0.22)] transition group-hover:scale-105 group-hover:bg-gold-light sm:h-24 sm:w-24">
            <svg viewBox="0 0 24 24" className="ml-1 h-9 w-9 sm:h-10 sm:w-10" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
          </span>
          <span className="absolute bottom-4 left-0 right-0 text-center text-xs font-medium tracking-wide text-paper/80 sm:bottom-6 sm:text-sm">1 min 50 s · com som</span>
        </button>
      )}
    </div>
  );
}
