import { WhatsAppIcon } from "@/components/icons";
import { hasSupport, supportLink } from "@/lib/support";

export function SupportButton({ topic, className = "btn btn-gold" }: { topic?: string; className?: string }) {
  if (!hasSupport) {
    return <p className="font-semibold">O atendimento por WhatsApp será liberado em breve.</p>;
  }
  const msg = `Olá! Preciso de ajuda na Aquilae${topic ? ` (${topic})` : ""}.`;
  return (
    <a href={supportLink(msg)} target="_blank" rel="noopener noreferrer" className={className}>
      <WhatsAppIcon size={19} />Falar com o suporte
    </a>
  );
}
