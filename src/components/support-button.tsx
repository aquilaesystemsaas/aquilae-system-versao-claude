import { hasSupport, supportLink } from "@/lib/support";

export function SupportButton({ topic, className = "btn btn-gold" }: { topic?: string; className?: string }) {
  if (!hasSupport) {
    return <p className="text-sm text-muted">O atendimento por WhatsApp será liberado em breve.</p>;
  }
  const msg = `Olá! Preciso de ajuda na Aquilae${topic ? ` (${topic})` : ""}.`;
  return (
    <a href={supportLink(msg)} target="_blank" rel="noopener noreferrer" className={className}>
      Falar com o suporte no WhatsApp
    </a>
  );
}
