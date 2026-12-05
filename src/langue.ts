// Langue de la page (fr ou en) et bouton de changement de langue.
// Les textes des pages sont dans le HTML (fr : /, en : /en/) ; seuls les quelques
// textes produits par le TypeScript sont ici.

export type Langue = 'fr' | 'en';

export const langue: Langue = document.documentElement.lang === 'en' ? 'en' : 'fr';

/** Choisit le texte dans la langue de la page. */
export const t = (fr: string, en: string): string => (langue === 'en' ? en : fr);

/**
 * Le bouton FR / EN garde l'endroit où l'on est : la section (#contact)
 * ou le code d'attestation en cours (verif.html#4E9DR8RH).
 * Sans JS, le lien mène simplement au début de l'autre version.
 */
export function initChangementLangue(): void {
  document.querySelectorAll<HTMLAnchorElement>('[data-lang-switch]').forEach((lien) => {
    const base = lien.getAttribute('href') ?? '/';
    lien.addEventListener('click', () => {
      lien.href = base + location.hash;
    });
  });
}
