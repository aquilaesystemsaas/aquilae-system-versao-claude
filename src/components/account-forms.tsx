"use client";
import { useActionState } from "react";
import { saveProfile, saveBusiness, changePassword } from "@/app/app/configuracoes/actions";
import { safe } from "@/lib/act";
import { FormFeedback } from "@/components/form-feedback";
import { SubmitButton } from "@/components/submit-button";
import { PasswordField } from "@/components/password-field";
import { useSaved } from "@/components/ui/edit-sheet";
import { ActionForm } from "@/components/ui/action-form";
import { GrowField } from "./ui/grow";

const sendProfile = safe(saveProfile);
const sendBusiness = safe(saveBusiness);
const sendPassword = safe(changePassword);

function F({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="lbl">{label}</label>
      {children}
      {hint && <p className="hint mt-1.5">{hint}</p>}
    </div>
  );
}

export function ProfileForm({ v }: { v: { full_name: string; phone: string; whatsapp: string; creci: string; city: string; state: string } }) {
  const [state, action] = useActionState(sendProfile, undefined);
  useSaved(state);
  return (
    <ActionForm action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <F id="p-name" label="Nome completo"><GrowField id="p-name" name="full_name" defaultValue={v.full_name} required minLength={2} maxLength={120} autoComplete="name" enterKeyHint="next" /></F>
        <F id="p-creci" label="CRECI"><input id="p-creci" name="creci" defaultValue={v.creci} maxLength={30} className="field" /></F>
        <F id="p-phone" label="Telefone"><input id="p-phone" name="phone" type="tel" defaultValue={v.phone} maxLength={30} autoComplete="tel" className="field" /></F>
        <F id="p-wa" label="WhatsApp"><input id="p-wa" name="whatsapp" type="tel" defaultValue={v.whatsapp} maxLength={30} className="field" /></F>
        <F id="p-city" label="Cidade"><input id="p-city" name="city" defaultValue={v.city} maxLength={80} className="field" /></F>
        <F id="p-uf" label="Estado"><input id="p-uf" name="state" defaultValue={v.state} maxLength={2} className="field uppercase" placeholder="SP" /></F>
      </div>
      <FormFeedback state={state?.error ? state : undefined} />
      <SubmitButton pending="Salvando">Salvar</SubmitButton>
    </ActionForm>
  );
}

export function BusinessForm({ v, canEdit }: { v: { name: string; phone: string; email: string; address_text: string; creci: string; creci_state: string }; canEdit: boolean }) {
  const [state, action] = useActionState(sendBusiness, undefined);
  useSaved(state);
  return (
    <ActionForm action={action} className="space-y-4">
      <fieldset disabled={!canEdit} className="space-y-4 disabled:opacity-70">
        <div className="grid gap-4 sm:grid-cols-2">
          <F id="b-name" label="Nome do negócio" hint="Aparece no painel."><GrowField id="b-name" name="name" defaultValue={v.name} required minLength={2} maxLength={120} enterKeyHint="next" /></F>
          <F id="b-email" label="E-mail do negócio"><input id="b-email" name="email" type="email" defaultValue={v.email} maxLength={254} className="field" /></F>
          <F id="b-phone" label="Telefone do negócio"><input id="b-phone" name="phone" type="tel" defaultValue={v.phone} maxLength={30} className="field" /></F>
          <F id="b-addr" label="Endereço"><input id="b-addr" name="address_text" defaultValue={v.address_text} maxLength={250} className="field" /></F>
          <F id="b-creci" label="CRECI do negócio"><input id="b-creci" name="creci" defaultValue={v.creci} maxLength={30} className="field" /></F>
          <F id="b-uf" label="Estado do CRECI"><input id="b-uf" name="creci_state" defaultValue={v.creci_state} maxLength={2} className="field uppercase" placeholder="SP" /></F>
        </div>
      </fieldset>
      {!canEdit && <p className="hint">Só o responsável pela conta pode alterar estes dados.</p>}
      <FormFeedback state={state?.error ? state : undefined} />
      {canEdit && <SubmitButton pending="Salvando">Salvar</SubmitButton>}
    </ActionForm>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(sendPassword, undefined);
  useSaved(state);
  return (
    <ActionForm action={action} className="space-y-4">
      <F id="pw-cur" label="Senha atual"><input id="pw-cur" name="current" type="password" autoComplete="current-password" required className="field" /></F>
      <PasswordField id="pw-new" label="Nova senha" />
      <F id="pw-conf" label="Confirmar nova senha"><input id="pw-conf" name="confirm" type="password" autoComplete="new-password" minLength={10} required className="field" /></F>
      <FormFeedback state={state?.error ? state : undefined} />
      <SubmitButton pending="Alterando">Alterar senha</SubmitButton>
    </ActionForm>
  );
}
