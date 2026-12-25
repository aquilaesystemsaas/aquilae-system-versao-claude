import { InstagramIcon, FacebookIcon, YouTubeIcon, TikTokIcon, LinkedInIcon } from "@/components/icons";
import { socialNetworks } from "@/lib/social";

const icons = { instagram: InstagramIcon, facebook: FacebookIcon, youtube: YouTubeIcon, tiktok: TikTokIcon, linkedin: LinkedInIcon } as const;

/** Ícones das redes sociais que o corretor preencheu. Não mostra nada se não houver nenhuma. */
export function SocialLinks({ social, size = 20, className = "" }: { social: Record<string, string> | null | undefined; size?: number; className?: string }) {
  const list = socialNetworks.filter((n) => social?.[n.key] && /^https:\/\//.test(social[n.key]));
  if (list.length === 0) return null;
  return (
    <ul className={`flex flex-wrap items-center gap-2 ${className}`}>
      {list.map((n) => {
        const Icon = icons[n.key];
        return (
          <li key={n.key}>
            <a href={social![n.key]} target="_blank" rel="noopener noreferrer" aria-label={`${n.label} (abre em nova aba)`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl shadow-[inset_0_0_0_1px_currentColor] opacity-75 transition-opacity hover:opacity-100">
              <Icon size={size} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
