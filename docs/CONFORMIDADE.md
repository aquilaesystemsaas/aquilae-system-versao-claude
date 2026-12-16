# Conformidade legal, privacidade e acessibilidade

Checklist vivo. Os textos legais são um ponto de partida sólido, **mas precisam de revisão de um advogado** antes do lançamento.

| # | Item | Situação | Onde |
|---|------|----------|------|
| 1 | Política de privacidade | Feita (LGPD, controlador × operador) | `/privacidade` |
| 2 | Termos de uso | Feitos | `/termos` |
| 3 | Política de cookies | Feita, com tabela de cookies | `/cookies` |
| 4 | Aviso de cookies | Feito: aceitar, recusar e personalizar com o mesmo destaque; reabre pelo rodapé | `components/cookie-consent.tsx` |
| 5 | Política de reembolso | Feita (7 dias, CDC art. 49) | `/reembolso` |
| 6 | Consentimento nos formulários | Cadastro: aceite obrigatório + versão registrada; marketing separado e desmarcado. Leads e envio de imóvel: `consent_accepted` já exigido pelo banco, agora com `consent_version` | migrações 011/012 |
| 7 | Só os dados necessários | Telefone/WhatsApp opcionais no cadastro; banco exige nome + 1 meio de contato nos formulários públicos | migração 011 |
| 8 | Analytics | Só carrega depois do consentimento (Vercel Web Analytics) | `cookie-consent.tsx` |
| 9 | Embeds de terceiros | YouTube só carrega com consentimento ou clique ("Carregar vídeo") | `consent-embed.tsx` |
| 10 | Site acessível | Link "Pular para o conteúdo", `main` em todas as páginas, rótulos em todos os campos, foco visível | layouts |
| 11 | Texto alternativo | Campo de descrição por foto no cadastro de imóveis (`alt_text`) | `photo-manager.tsx` |
| 12 | Contraste | Ouro em texto sobre fundo claro trocou para `gold-dark` (5,2:1); textos claros sobre preto com no mínimo 60% | `tailwind.config.ts` |
| 13 | Formulário pelo teclado | Etapas, botões e envio de fotos operáveis por teclado; campo de foto mostra foco | — |
| 14 | Botões claros | Rótulos descritivos ("Mover foto 2 para a esquerda", "Salvar e publicar") | — |
| 15 | Sem avaliação falsa | Banco só permite depoimento visível com autorização do autor (`consent_confirmed_at`); nenhum número ou depoimento inventado no site | migração 011 |
| 16 | Dados da empresa | Rodapé e textos usam `NEXT_PUBLIC_COMPANY_*`; CRECI/CNPJ/endereço por corretor em `organizations` (exibidos no site do corretor no Marco 3) | `config/company.ts` |
| 17 | Direitos de imagem | Declaração obrigatória antes de enviar fotos e para publicar (`images_rights_confirmed_at`); cláusula nos Termos | property-form |
| 18 | Leis locais | LGPD, Marco Civil (retenção de logs 6 meses), CDC (arrependimento, publicidade), Lei Brasileira de Inclusão, normas COFECI/CRECI (CRECI no anúncio) | textos legais |
| 19 | Outros riscos | Cabeçalhos de segurança + CSP, canal de solicitações do titular (`privacy_requests`), campo isca anti-robô; ver pendências abaixo | `next.config.mjs` |

## Pendências (precisam de você ou de decisão)
1. **Dados da empresa** — na Vercel, em Settings → Environment Variables, definir: `NEXT_PUBLIC_COMPANY_LEGAL_NAME`, `_CNPJ`, `_ADDRESS`, `_EMAIL`, `_PRIVACY_EMAIL`, `_DPO_NAME`, `_FORUM_CITY`. Enquanto vazios, os textos mostram "a definir".
2. **Revisão jurídica** dos 4 textos (principalmente prazos de retenção, limitação de responsabilidade e reembolso quando os preços forem definidos).
3. **Vercel**: ativar Web Analytics no projeto (Analytics → Enable).
4. **Supabase**: ativar "Leaked password protection" (Authentication → Sign In / Providers → Password).
5. **CAPTCHA** (Cloudflare Turnstile) nos formulários públicos dos sites dos corretores: entra no Marco 3.
6. **Exclusão/exportação de conta** pelo painel: por enquanto via formulário de solicitação; automatizar depois.
7. **Next.js 16**: 3 avisos restantes do `npm audit` só se resolvem na versão 16 (migração maior, feita em marco próprio).
8. **Termos para os visitantes dos sites dos corretores**: cada site público terá política de privacidade própria do corretor (modelo gerado), no Marco 3.

## Marco 3 — site público
- Endereços de imóvel e coordenadas precisas só saem na API pública quando o corretor marca "mostrar endereço exato" (visão `public_properties`); a tabela base não é mais legível por visitantes.
- Imóvel só aparece no site público se estiver publicado **e** com a declaração de direito de uso das imagens.
- Formulário do site: consentimento obrigatório com versão, campo isca, tempo mínimo e Cloudflare Turnstile (ative definindo `NEXT_PUBLIC_TURNSTILE_SITE_KEY` e `TURNSTILE_SECRET_KEY` na Vercel).
- Mapa (OpenStreetMap) e vídeo (YouTube) só carregam com consentimento ou clique.
- Cada site tem política de privacidade própria (controlador = corretor). **Revisar o texto-modelo com advogado.**
- Subdomínios/domínios próprios: defina `NEXT_PUBLIC_ROOT_DOMAIN` quando comprar o domínio; o middleware já responde por subdomínio e por domínios cadastrados em `site_domains`.
