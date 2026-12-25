import { unstable_rethrow } from "next/navigation";

const MSG = "Não deu para salvar. Confira a internet e tente de novo.";

/** Evento ouvido por <Wake />, no layout raiz. */
export const WAKE = "aq-wake";
/**
 * Falha conhecida do React com as ações do Next: a página atualizada chega, mas em cerca de 1 a cada 10 vezes
 * só aparece quando outra coisa muda na tela. Depois de cada ação, alguns toques invisíveis garantem que ela apareça.
 */
const wake = () => { for (const ms of [50, 150, 350, 750, 1500, 3000]) window.setTimeout(() => window.dispatchEvent(new Event(WAKE)), ms); };

/**
 * Chama uma ação do servidor. Se a internet cair no meio, devolve um erro comum:
 * a tela continua no lugar, avisa e volta ao que era, em vez de cair ou fingir que salvou.
 *
 * As ações já devolvem a página atualizada (revalidatePath): não é preciso chamar router.refresh() depois.
 */
export async function act<T extends { ok: boolean; error?: string }>(call: Promise<T>): Promise<T> {
  try {
    return await call;
  } catch (e) {
    unstable_rethrow(e); // sessão vencida e outros redirecionamentos seguem o caminho normal
    return { ok: false, error: MSG } as T;
  } finally {
    wake();
  }
}

/** O mesmo para formulários (useActionState): tudo o que a pessoa digitou continua nos campos. */
export function safe<S extends { error?: string } | undefined>(send: (prev: S, fd: FormData) => Promise<S>, error = MSG) {
  return async (prev: S, fd: FormData): Promise<S> => {
    try {
      return await send(prev, fd);
    } catch (e) {
      unstable_rethrow(e);
      return { error } as S;
    } finally {
      wake();
    }
  };
}
