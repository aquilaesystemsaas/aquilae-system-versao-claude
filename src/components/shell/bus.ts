/** Recados entre telas e a moldura do painel: abrir a criação rápida, a busca ou o menu de qualquer lugar. */
export type CreateKind = "lead" | "visit" | "task" | "property";
export type CreateSeed = { kind: CreateKind; person?: { id: string; name: string; from: "contact" | "lead" }; propertyId?: string; day?: string; type?: string; title?: string; property?: { type?: string | null; hood?: string | null; city?: string | null; price?: number | null } };
export const CREATE = "aq-create";
export const SEARCH = "aq-search";
export const openCreate = (s: CreateSeed) => window.dispatchEvent(new CustomEvent<CreateSeed>(CREATE, { detail: s }));
export const openSearch = () => window.dispatchEvent(new Event(SEARCH));
