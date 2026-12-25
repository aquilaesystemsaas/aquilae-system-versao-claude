"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { deleteSubmission, updateSubmission } from "@/app/app/avaliacoes/actions";
import { ago } from "@/lib/crm";
import { submissionStatuses, submissionTones, type SubmissionStatus } from "@/lib/submissions";
import { BuildingIcon, ChevronRightIcon, TrashIcon, WhatsAppIcon } from "./icons";
import { openCreate } from "./shell/bus";
import { Tag } from "./tag";
import { ask, toast } from "./ui/feedback";
import { Sheet } from "./ui/sheet";

export type SubmissionView = {
  id: string; name: string; phone: string | null; whatsapp: string | null; email: string | null;
  property_type: string | null; type_label: string | null; neighborhood: string | null; city: string | null; state: string | null;
  desired_price: number | null; description: string | null; status: SubmissionStatus; broker_notes: string | null;
  created_at: string; photos: string[]; wa: string | null; priceLabel: string | null;
};

/** Pedido de avaliação: a linha mostra o imóvel; o toque abre tudo numa folha, com situação e anotação que salvam sozinhas. */
export function SubmissionCard({ s }: { s: SubmissionView }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus>(s.status);
  const [notes, setNotes] = useState(s.broker_notes ?? "");
  const [pending, start] = useTransition();
  const saved = useRef({ status: s.status, notes: s.broker_notes ?? "" });
  useEffect(() => { setStatus(s.status); saved.current = { status: s.status, notes: s.broker_notes ?? "" }; }, [s.status, s.broker_notes]);

  const what = s.type_label ?? "Imóvel", place = s.neighborhood ?? s.city, title = place ? `${what} em ${place}` : what;
  const save = (st: SubmissionStatus, n: string) => {
    if (st === saved.current.status && n === saved.current.notes) return;
    const old = saved.current;
    saved.current = { status: st, notes: n };
    start(async () => {
      const r = await updateSubmission(s.id, st, n);
      if (r.ok) { toast(st !== old.status ? `Agora em ${submissionStatuses[st]}` : "Anotação salva"); router.refresh(); }
      else { saved.current = old; setStatus(old.status); toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); }
    });
  };
  const close = () => { save(status, notes); setOpen(false); };
  const remove = async () => {
    if (!(await ask({ title: `Excluir o pedido de ${s.name}?`, text: "As fotos enviadas também são apagadas. Isso não tem volta.", yes: "Excluir", danger: true }))) return;
    start(async () => { const r = await deleteSubmission(s.id); if (r.ok) { setOpen(false); toast("Pedido excluído"); router.refresh(); } else toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); });
  };

  return (
    <li className="row">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {s.photos[0] ? <img src={s.photos[0]} alt="" loading="lazy" className="thumb" /> : <span className="thumb !flex items-center justify-center text-muted"><BuildingIcon size={22} /></span>}
      <div className="min-w-0">
        <h3><button type="button" className="hit text-left" aria-haspopup="dialog" onClick={() => setOpen(true)}>{title}</button></h3>
        <p className="truncate">{s.name}{s.priceLabel ? `, pede ${s.priceLabel}` : ""}</p>
        <p className="mt-1 flex items-center gap-2"><Tag tone={submissionTones[status]}>{submissionStatuses[status]}</Tag><span suppressHydrationWarning>{ago(s.created_at)}</span></p>
      </div>
      {s.wa ? <a href={s.wa} target="_blank" rel="noopener noreferrer" className={`wa up ${status === "new" ? "wa-go !w-11 !px-0" : ""}`} aria-label={`Chamar ${s.name} no WhatsApp (nova aba)`}><WhatsAppIcon size={20} /></a> : <span className="go"><ChevronRightIcon size={20} /></span>}

      <Sheet open={open} onClose={close} label={`Pedido de ${s.name}`}>
        <div className="space-y-5 pt-1 lg:pt-4">
          {s.photos.length > 0 && (
            <ul className="car" aria-label="Fotos enviadas">
              {s.photos.map((u, i) => (
                <li key={u} className={s.photos.length === 1 ? "!flex-[0_0_calc(100%-1rem)]" : ""}><a href={u} target="_blank" rel="noopener noreferrer" aria-label={`Abrir a foto ${i + 1} em tamanho grande (nova aba)`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt={`Foto ${i + 1} enviada por ${s.name}`} loading="lazy" className="thumb !h-40" />
                </a></li>
              ))}
            </ul>
          )}
          <div>
            <h2 className="text-[1.375rem] font-semibold leading-7 tracking-[-0.026em]">{title}</h2>
            <p className="mt-0.5 text-tx2">{s.priceLabel ? `${s.name} imagina ${s.priceLabel}` : `Pedido de ${s.name}`}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {s.wa && <a href={s.wa} target="_blank" rel="noopener noreferrer" className="btn btn-gold !px-3"><WhatsAppIcon size={19} />Chamar<span className="sr-only"> no WhatsApp (nova aba)</span></a>}
            <button type="button" className="btn btn-line !px-3" onClick={() => { close(); window.setTimeout(() => openCreate({ kind: "property", title, property: { type: s.property_type, hood: s.neighborhood, city: s.city, price: s.desired_price } }), 280); }}><BuildingIcon size={19} />Cadastrar</button>
          </div>
          <div><p className="lbl" id={`st-${s.id}`}>Situação</p><div className="opts" role="group" aria-labelledby={`st-${s.id}`}>{(Object.keys(submissionStatuses) as SubmissionStatus[]).map((k) => <button key={k} type="button" className="opt" aria-pressed={status === k} disabled={pending} onClick={() => { setStatus(k); save(k, notes); }}>{submissionStatuses[k]}</button>)}</div></div>
          <dl className="dl">
            {[s.neighborhood, s.city, s.state].some(Boolean) && <><dt>Onde fica</dt><dd>{[s.neighborhood, s.city, s.state].filter(Boolean).join(", ")}</dd></>}
            {s.phone && <><dt>Telefone</dt><dd className="num">{s.phone}</dd></>}
            {s.email && <><dt>E-mail</dt><dd>{s.email}</dd></>}
            <dt>Recebido</dt><dd suppressHydrationWarning>{ago(s.created_at)}</dd>
          </dl>
          {s.description && <p className="whitespace-pre-line rounded-2xl bg-soft px-4 py-3">{s.description}</p>}
          <div><label htmlFor={`nt-${s.id}`} className="lbl">Suas anotações</label><textarea id={`nt-${s.id}`} rows={3} maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => save(status, notes)} placeholder="Só você vê. Salva sozinho." className="field" /></div>
          <button type="button" disabled={pending} className="mini mini-bad !min-h-11" onClick={remove}><TrashIcon size={17} />Excluir pedido</button>
        </div>
      </Sheet>
    </li>
  );
}
