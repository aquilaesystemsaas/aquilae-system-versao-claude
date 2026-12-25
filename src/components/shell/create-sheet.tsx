"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { createAppointment, createTask, quickLead } from "@/app/app/crm-actions";
import { saveProperty } from "@/app/app/imoveis/actions";
import { act } from "@/lib/act";
import { appointmentTypes, isoToLocalInput, taskPriorities, type AppointmentType } from "@/lib/crm";
import { moneyFrom } from "@/lib/money";
import { emptyProperty, imageUrl, propertyTypes } from "@/lib/properties";
import { whatsappDigits } from "@/lib/site-shared";
import { createClient } from "@/lib/supabase/client";
import { Avatar } from "../avatar";
import { BuildingIcon, CheckIcon, SearchIcon, UserIcon, WhatsAppIcon, XIcon } from "../icons";
import { Sheet } from "../ui/sheet";
import { toast } from "../ui/feedback";
import { addDays, labelDay, nextSlot, todayKey, When } from "../ui/when";
import { openSearch, type CreateKind, type CreateSeed } from "./bus";

type Person = { id: string; name: string; phone: string | null; from: "contact" | "lead" };
type Prop = { id: string; title: string; image: string | null };
type Data = { people: Person[]; props: Prop[]; apps: { at: string; title: string }[] };
let cache: { at: number; data: Data } | null = null;

async function load(): Promise<Data> {
  if (cache && Date.now() - cache.at < 30_000) return cache.data;
  const sb = createClient();
  const [c, l, p, a] = await Promise.all([
    sb.from("contacts").select("id, full_name, phone, whatsapp").order("updated_at", { ascending: false }).limit(300),
    sb.from("leads").select("id, name, phone, whatsapp").is("contact_id", null).in("status", ["new", "contacted", "qualified"]).order("created_at", { ascending: false }).limit(200),
    sb.from("properties").select("id, title, images:property_images(storage_path, is_cover, position)").in("status", ["published", "hidden", "draft"]).order("updated_at", { ascending: false }).limit(24),
    sb.from("appointments").select("title, starts_at").eq("status", "scheduled").gte("starts_at", new Date().toISOString()).order("starts_at").limit(80),
  ]);
  const data: Data = {
    people: [...(l.data ?? []).map((x) => ({ id: x.id as string, name: x.name as string, phone: (x.whatsapp ?? x.phone) as string | null, from: "lead" as const })), ...(c.data ?? []).map((x) => ({ id: x.id as string, name: x.full_name as string, phone: (x.whatsapp ?? x.phone) as string | null, from: "contact" as const }))],
    props: (p.data ?? []).map((x) => { const im = [...((x.images ?? []) as { storage_path: string; is_cover: boolean; position: number }[])].sort((q, w) => Number(w.is_cover) - Number(q.is_cover) || q.position - w.position)[0]; return { id: x.id as string, title: x.title as string, image: im ? imageUrl(im.storage_path) : null }; }),
    apps: (a.data ?? []).map((x) => ({ at: isoToLocalInput(x.starts_at as string), title: x.title as string })),
  };
  cache = { at: Date.now(), data };
  return data;
}

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function maskPhone(v: string): string {
  if (v.trim().startsWith("+")) return v;
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length < 3) return d.length ? `(${d}` : "";
  const cut = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, cut)}${d.length > cut ? `-${d.slice(cut)}` : ""}`;
}
export const maskMoney = (v: string) => { const d = v.replace(/\D/g, "").replace(/^0+/, "").slice(0, 11); return d.replace(/\B(?=(\d{3})+(?!\d))/g, "."); };

function PersonField({ people, value, onPick, text, onText }: { people: Person[]; value: Person | null; onPick: (p: Person | null) => void; text: string; onText: (v: string) => void }) {
  if (value) return (
    <div className="flex items-center gap-3 border-b border-hair2 pb-2.5">
      <Avatar name={value.name} size={40} /><div className="min-w-0 flex-1"><p className="text-sm text-tx2">Com quem</p><p className="truncate text-[1.0625rem] font-semibold">{value.name}</p></div>
      <button type="button" className="icb text-muted" aria-label="Trocar a pessoa" onClick={() => onPick(null)}><XIcon size={18} /></button>
    </div>
  );
  const t = plain(text.trim());
  const list = (t ? people.filter((p) => plain(p.name).includes(t) || (t.replace(/\D/g, "").length > 3 && (p.phone ?? "").replace(/\D/g, "").includes(t.replace(/\D/g, "")))) : people).slice(0, t ? 4 : 5);
  return (
    <div>
      <label className="big"><span>Com quem</span><input value={text} onChange={(e) => onText(e.target.value)} placeholder="Nome do cliente" autoComplete="off" maxLength={120} /></label>
      {list.length > 0 && <div className="opts opts-x mt-2.5">{list.map((p) => <button key={p.from + p.id} type="button" className="opt !pl-2" onClick={() => { onPick(p); onText(""); }}><Avatar name={p.name} size={28} />{p.name.split(" ").slice(0, 2).join(" ")}</button>)}</div>}
    </div>
  );
}

function PropField({ props, value, onPick, label }: { props: Prop[]; value: string; onPick: (id: string) => void; label: string }) {
  const [q, setQ] = useState<string | null>(null);
  if (!props.length) return null;
  const list = q ? props.filter((p) => plain(p.title).includes(plain(q))) : props;
  const ordered = value ? [...list].sort((a, b) => Number(b.id === value) - Number(a.id === value)) : list;
  return (
    <div>
      <p className="text-sm text-tx2">{label}</p>
      {q !== null && <input autoFocus className="field mt-2" placeholder="Nome do imóvel" value={q} onChange={(e) => setQ(e.target.value)} />}
      <div className="pick">
        {(q !== null ? list : ordered).slice(0, q !== null ? 12 : 6).map((p) => (
          <button key={p.id} type="button" aria-pressed={p.id === value} onClick={() => onPick(p.id === value ? "" : p.id)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.image ? <img src={p.image} alt="" className="thumb" /> : <span className="thumb text-muted"><BuildingIcon size={22} /></span>}
            <span className="line-clamp-2">{p.title}</span>
          </button>
        ))}
        {q === null && props.length > 6 && <button type="button" onClick={() => setQ("")}><span className="thumb text-tx2"><SearchIcon size={20} /></span>Outro</button>}
      </div>
    </div>
  );
}

type PhoneBook = { select: (f: string[], o?: { multiple?: boolean }) => Promise<{ name?: string[]; tel?: string[] }[]> };
const TABS: [CreateKind | "rental", string][] = [["lead", "Lead"], ["visit", "Visita"], ["task", "Tarefa"], ["property", "Imóvel"], ["rental", "Aluguel"]];
const verbs: Record<string, string> = { visit: "Visita com", meeting: "Reunião com", call: "Ligação com", signing: "Assinatura com", other: "Compromisso com" };
const alone: Record<string, string> = { visit: "Visita", meeting: "Reunião", call: "Ligação", signing: "Assinatura", other: "Compromisso" };

/** O botão +: abre direto no lead e troca para visita, tarefa ou imóvel sem sair da tela. */
export function CreateSheet({ seed, onClose }: { seed: CreateSeed | null; onClose: () => void }) {
  const router = useRouter();
  const [kind, setKind] = useState<CreateKind>("lead");
  const [data, setData] = useState<Data>(cache?.data ?? { people: [], props: [], apps: [] });
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  const [book, setBook] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", prop: "", person: null as Person | null, who: "", type: "visit" as AppointmentType, when: nextSlot(), title: "", minutes: "60", reminder: "60", place: "", notes: "", due: "", prio: "medium", purpose: "sale", ptype: "house", price: "", hood: "", city: "" });
  const put = (p: Partial<typeof f>) => { setErr(""); setF((x) => ({ ...x, ...p })); };
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => { setBook("contacts" in navigator && "ContactsManager" in window); }, []);
  useEffect(() => {
    if (!seed) return;
    setKind(seed.kind); setErr("");
    setF({ name: "", phone: "", prop: seed.propertyId ?? "", person: seed.person ? { ...seed.person, phone: null } : null, who: "", type: (seed.type as AppointmentType) ?? "visit", when: seed.day ? `${seed.day}T${nextSlot().slice(11)}` : nextSlot(), title: seed.title ?? "", minutes: "60", reminder: "60", place: "", notes: "", due: "", prio: "medium", purpose: "sale", ptype: seed.property?.type ?? "house", price: moneyFrom(seed.property?.price), hood: seed.property?.hood ?? "", city: seed.property?.city ?? "" });
    void load().then(setData).catch(() => { /* sem lista: dá para salvar escrevendo */ });
    if (seed.kind === "lead" || seed.kind === "property") { const t = window.setTimeout(() => first.current?.focus(), 380); return () => clearTimeout(t); }
  }, [seed]);

  const finish = (text: string, href?: string) => { cache = null; onClose(); toast(text, href ? { action: "Abrir", onAction: () => router.push(href) } : {}); };

  const saveLead = (call: boolean) => start(async () => {
    const r = await act(quickLead({ name: f.name, phone: f.phone, propertyId: f.prop || null }));
    if (!r.ok) { setErr(r.error ?? "Não deu certo. Tente de novo."); return; }
    const wa = whatsappDigits(f.phone);
    if (call && wa) { const u = `https://wa.me/${wa}`; if (!window.open(u, "_blank", "noopener")) window.location.href = u; }
    finish("Lead salvo", `/app/leads/${r.id}`);
  });
  const who = f.person?.name ?? f.who.trim();
  const autoTitle = who ? `${verbs[f.type]} ${who.split(" ").slice(0, 2).join(" ")}` : alone[f.type];
  const saveVisit = () => start(async () => {
    const r = await act(createAppointment({ title: f.title.trim() || autoTitle, type: f.type, start: f.when, minutes: Number(f.minutes), location: f.place, notes: f.notes, contactId: f.person?.from === "contact" ? f.person.id : null, leadId: f.person?.from === "lead" ? f.person.id : null, propertyId: f.prop || null, reminderMinutes: f.reminder === "" ? null : Number(f.reminder) }));
    if (!r.ok) { setErr(r.error ?? "Não deu certo. Tente de novo."); return; }
    finish(`Marcado para ${labelDay(f.when.slice(0, 10)).toLowerCase()} às ${f.when.slice(11)}`, "/app/agenda");
  });
  const saveTask = () => start(async () => {
    const r = await act(createTask({ title: f.title, due: f.due || null, priority: f.prio, contactId: f.person?.from === "contact" ? f.person.id : null, leadId: f.person?.from === "lead" ? f.person.id : null, propertyId: f.prop || null }));
    if (!r.ok) { setErr(r.error ?? "Não deu certo. Tente de novo."); return; }
    finish("Tarefa criada");
  });
  const saveProp = () => start(async () => {
    const r = await act(saveProperty(null, { ...emptyProperty, property_type: f.ptype, title: f.title, purpose: f.purpose, sale_price: f.purpose === "rent" ? "" : f.price, rent_price: f.purpose === "sale" ? "" : f.price, neighborhood: f.hood, city: f.city }));
    if (!r.ok) { setErr(r.error); return; }
    cache = null; onClose(); toast("Rascunho criado. Agora as fotos."); router.push(`/app/imoveis/${r.id}?etapa=fotos`);
  });

  const submit = kind === "lead" ? () => saveLead(false) : kind === "visit" ? saveVisit : kind === "task" ? saveTask : saveProp;
  const more = "cursor-pointer list-none py-2 text-sm font-semibold text-tx2 [&::-webkit-details-marker]:hidden";
  const t = todayKey();
  const dues: [string, string][] = [["", "Sem data"], [`${t}T18:00`, "Hoje"], [`${addDays(t, 1)}T09:00`, "Amanhã"], [`${addDays(t, 3)}T09:00`, "Em 3 dias"], [`${addDays(t, 7)}T09:00`, "Em 1 semana"]];

  return (
    <Sheet open={seed !== null} onClose={onClose} label="Criar">
      <div className="opts opts-x lg:pt-4" role="group" aria-label="O que você quer criar">
        {TABS.map(([k, l]) => <button key={k} type="button" className="opt" aria-pressed={kind === k} onClick={() => { if (k === "rental") { onClose(); router.push("/app/alugueis/novo"); return; } setErr(""); setKind(k); }}>{l}</button>)}
      </div>
      <form className="pt-5" onSubmit={(e) => { e.preventDefault(); if (!pending) submit(); }}>
        {kind === "lead" && (
          <div className="space-y-4">
            <div><h2 className="text-[1.625rem] font-semibold leading-8 tracking-[-0.03em]">Novo lead</h2><p className="text-tx2">Só o essencial. O resto você completa depois.</p></div>
            {book && <button type="button" className="btn btn-sm btn-line w-full" onClick={async () => { try { const [c] = await (navigator as unknown as { contacts: PhoneBook }).contacts.select(["name", "tel"], { multiple: false }); if (c) put({ name: c.name?.[0] ?? f.name, phone: maskPhone((c.tel?.[0] ?? "").replace(/^\+?55(?=\d{10,11}$)/, "")) || f.phone }); } catch { /* a pessoa desistiu */ } }}><UserIcon size={18} />Pegar da agenda do celular</button>}
            <label className="big"><span>Nome</span><input ref={first} value={f.name} onChange={(e) => put({ name: e.target.value })} autoComplete="off" autoCapitalize="words" maxLength={200} enterKeyHint="next" /></label>
            <label className="big"><span>WhatsApp</span><input value={f.phone} onChange={(e) => put({ phone: maskPhone(e.target.value) })} type="tel" inputMode="tel" autoComplete="off" placeholder="(11) 91234-5678" enterKeyHint="done" /></label>
            <PropField props={data.props} value={f.prop} onPick={(v) => put({ prop: v })} label="Interesse, se souber" />
          </div>
        )}
        {kind === "visit" && (
          <div className="space-y-4">
            <div className="seg [&>button]:!px-0 [&>button]:!text-[0.8125rem]" role="group" aria-label="Tipo">{(Object.keys(appointmentTypes) as AppointmentType[]).map((k) => <button key={k} type="button" aria-pressed={f.type === k} onClick={() => put({ type: k })}>{k === "other" ? "Outro" : alone[k]}</button>)}</div>
            <PersonField people={data.people} value={f.person} onPick={(p) => put({ person: p })} text={f.who} onText={(v) => put({ who: v })} />
            <When value={f.when} onChange={(v) => put({ when: v })} busy={data.apps} />
            <PropField props={data.props} value={f.prop} onPick={(v) => put({ prop: v })} label="Imóvel" />
            <details><summary className={more}>Mais opções</summary>
              <div className="grid gap-3 pt-1 sm:grid-cols-2">
                <label className="sm:col-span-2"><span className="lbl">Título</span><input className="field" value={f.title} onChange={(e) => put({ title: e.target.value })} placeholder={autoTitle} maxLength={200} /></label>
                <label><span className="lbl">Duração</span><select className="field" value={f.minutes} onChange={(e) => put({ minutes: e.target.value })}>{[[30, "30 minutos"], [60, "1 hora"], [90, "1h30"], [120, "2 horas"], [240, "4 horas"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
                <label><span className="lbl">Lembrete</span><select className="field" value={f.reminder} onChange={(e) => put({ reminder: e.target.value })}><option value="">Sem lembrete</option><option value="30">30 min antes</option><option value="60">1 hora antes</option><option value="1440">1 dia antes</option></select></label>
                <label className="sm:col-span-2"><span className="lbl">Local</span><input className="field" value={f.place} onChange={(e) => put({ place: e.target.value })} placeholder="Endereço ou link da reunião" maxLength={300} /></label>
                <label className="sm:col-span-2"><span className="lbl">Observações</span><textarea className="field" rows={2} value={f.notes} onChange={(e) => put({ notes: e.target.value })} maxLength={2000} /></label>
              </div>
            </details>
          </div>
        )}
        {kind === "task" && (
          <div className="space-y-4">
            <label className="big"><span>O que precisa fazer</span><input value={f.title} onChange={(e) => put({ title: e.target.value })} placeholder="Ligar para retornar a proposta" maxLength={200} autoComplete="off" /></label>
            <div className="opts opts-x" role="group" aria-label="Até quando">{dues.map(([v, l]) => <button key={l} type="button" className="opt" aria-pressed={f.due === v} onClick={() => put({ due: v })}>{l}</button>)}
              <label className="opt" data-on={Boolean(f.due) && !dues.some(([v]) => v === f.due) ? "" : undefined}>{f.due && !dues.some(([v]) => v === f.due) ? `${labelDay(f.due.slice(0, 10))}, ${f.due.slice(11)}` : "Escolher"}<input type="datetime-local" value={f.due} onChange={(e) => put({ due: e.target.value })} onClick={(e) => { try { e.currentTarget.showPicker(); } catch { /* o toque já abre */ } }} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label="Escolher data e hora" /></label></div>
            <details><summary className={more}>Mais opções</summary>
              <div className="space-y-4 pt-1">
                <div><span className="lbl">Prioridade</span><div className="seg">{Object.entries(taskPriorities).map(([k, l]) => <button key={k} type="button" aria-pressed={f.prio === k} onClick={() => put({ prio: k })}>{l}</button>)}</div></div>
                <PersonField people={data.people} value={f.person} onPick={(p) => put({ person: p })} text={f.who} onText={(v) => put({ who: v })} />
                <PropField props={data.props} value={f.prop} onPick={(v) => put({ prop: v })} label="Imóvel" />
              </div>
            </details>
          </div>
        )}
        {kind === "property" && (
          <div className="space-y-4">
            <div><h2 className="text-[1.625rem] font-semibold leading-8 tracking-[-0.03em]">Novo imóvel</h2><p className="text-tx2">Cria um rascunho e já abre para as fotos.</p></div>
            <label className="big"><span>Nome do anúncio</span><input ref={first} value={f.title} onChange={(e) => put({ title: e.target.value })} placeholder="Casa com piscina e vista" maxLength={160} autoComplete="off" /></label>
            <div className="opts opts-x" role="group" aria-label="Tipo de imóvel">{Object.entries(propertyTypes).map(([k, l]) => <button key={k} type="button" className="opt" aria-pressed={f.ptype === k} onClick={() => put({ ptype: k })}>{l.split(" / ")[0]}</button>)}</div>
            <div className="seg" role="group" aria-label="Finalidade">{[["sale", "Venda"], ["rent", "Aluguel"]].map(([k, l]) => <button key={k} type="button" aria-pressed={f.purpose === k} onClick={() => put({ purpose: k })}>{l}</button>)}</div>
            <label className="big"><span>{f.purpose === "rent" ? "Aluguel por mês" : "Valor"}</span><span className="!flex items-baseline gap-2 !text-[1.3125rem] !leading-[1.875rem] font-semibold !text-[color:var(--c-text)]">R$<input value={f.price} onChange={(e) => put({ price: maskMoney(e.target.value) })} inputMode="numeric" placeholder="0" /></span></label>
            <div className="grid grid-cols-2 gap-4"><label className="big"><span>Bairro</span><input value={f.hood} onChange={(e) => put({ hood: e.target.value })} maxLength={120} autoComplete="off" /></label><label className="big"><span>Cidade</span><input value={f.city} onChange={(e) => put({ city: e.target.value })} maxLength={120} autoComplete="address-level2" /></label></div>
          </div>
        )}
        {err && <p role="alert" className="mt-4 bad">{err}</p>}
        <button type="submit" disabled={pending} className="btn btn-gold mt-5 !min-h-[3.375rem] w-full !rounded-[1.0625rem] !text-base">
          {pending ? <span className="spin" /> : <CheckIcon size={20} strokeWidth={2.2} />}{pending ? "Salvando" : kind === "lead" ? "Salvar lead" : kind === "visit" ? "Marcar na agenda" : kind === "task" ? "Criar tarefa" : "Criar e ir para as fotos"}
        </button>
        {kind === "lead" && <button type="button" disabled={pending} onClick={() => saveLead(true)} className="mx-auto mt-1.5 flex min-h-11 items-center gap-2 px-3 font-semibold text-tx2"><WhatsAppIcon size={18} />Salvar e chamar no WhatsApp</button>}
        {kind === "lead" && <p className="hint mt-1 text-center">Já existe? <button type="button" className="min-h-9 font-semibold text-tx underline underline-offset-4" onClick={() => { onClose(); window.setTimeout(openSearch, 280); }}>Procurar</button>. Quer pôr mais dados? <button type="button" className="min-h-9 font-semibold text-tx underline underline-offset-4" onClick={() => { onClose(); router.push("/app/leads/novo"); }}>Ficha completa</button></p>}
      </form>
    </Sheet>
  );
}
