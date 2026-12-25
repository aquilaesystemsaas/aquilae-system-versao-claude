import Link from "next/link";
import { SearchIcon } from "@/components/icons";
import { Empty } from "@/components/ui/page";

export default function PanelNotFound() {
  return <div className="narrow pt-6"><Empty icon={<SearchIcon size={24} />} title="Não encontramos isso aqui" text="Pode ter sido excluído ou o endereço mudou."><Link href="/app" className="btn btn-gold">Ir para o Início</Link></Empty></div>;
}
