// Vérification d'une attestation.
// Le code vient du #hash (QR code : /verif.html#CODE) ou du formulaire.
// On lit /v/<CODE>.json et on affiche l'un des quatre états de verif.html :
//   incomplet · authentique · réseau (vérification impossible) · inconnue.
import '@fontsource/lexend/latin-400.css';
import '@fontsource/lexend/latin-700.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import { initChangementLangue, t } from './langue.ts';

/** Format des fichiers public/v/<CODE>.json (créés par l'outil d'attestations). */
interface Attestation {
  code: string;
  type: string;
  beneficiaire: string;
  naissance?: string;
  formation: string;
  periode: string;
  delivree: string;
  signataire?: string;
  /** Seulement dans v/EXEMPLE.json */
  exemple?: boolean;
}

/** Afficher date et lieu de naissance ? Question ouverte, CLAUDE.md §9.3. Comportement actuel : oui. */
const AFFICHER_NAISSANCE = true;

/** Code de démonstration (v/EXEMPLE.json, fictif). Les vrais codes font 8 caractères. */
const CODE_EXEMPLE = 'EXEMPLE';
const LONGUEUR_CODE = 8;

const form = document.querySelector<HTMLFormElement>('[data-form]')!;
const champ = document.querySelector<HTMLInputElement>('#code')!;
const sortie = document.querySelector<HTMLElement>('[data-out]')!;

/** Majuscules, sans espaces ni tirets. */
const nettoyer = (s: string): string => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** « 4E9DR8RH » → « 4E9D-R8RH » (le code d'exemple reste tel quel). */
const formater = (code: string): string =>
  code.length === LONGUEUR_CODE ? `${code.slice(0, 4)}-${code.slice(4)}` : code;

/** Clone un <template> de verif.html et l'affiche. */
function afficher(id: string): HTMLElement {
  const tpl = document.querySelector<HTMLTemplateElement>(`#${id}`)!;
  const contenu = tpl.content.cloneNode(true) as DocumentFragment;
  sortie.replaceChildren(contenu);
  return sortie;
}

/** Ajoute une ligne <dt>/<dd> ; textContent : aucune injection HTML possible. */
function ajouterLigne(dl: HTMLElement, libelle: string, valeur: string | undefined): void {
  if (!valeur) return;
  const dt = document.createElement('dt');
  const dd = document.createElement('dd');
  dt.textContent = libelle;
  dd.textContent = valeur;
  dl.append(dt, dd);
}

type Resultat =
  | { etat: 'authentique'; data: Attestation }
  | { etat: 'inconnue' }
  | { etat: 'reseau' };

async function chercher(code: string): Promise<Resultat> {
  let reponse: Response;
  try {
    reponse = await fetch(`/v/${code}.json`, { cache: 'no-store' });
  } catch {
    return { etat: 'reseau' }; // pas de connexion
  }
  if (reponse.status >= 500) return { etat: 'reseau' }; // serveur indisponible
  if (!reponse.ok) return { etat: 'inconnue' }; // 404 : aucun fichier pour ce code

  try {
    const data = (await reponse.json()) as Attestation;
    // Le fichier doit bien parler du même code (évite toute réponse « par défaut » du serveur).
    return nettoyer(String(data.code ?? '')) === code ? { etat: 'authentique', data } : { etat: 'inconnue' };
  } catch {
    return { etat: 'inconnue' }; // réponse qui n'est pas un JSON d'attestation
  }
}

async function verifier(saisie: string): Promise<void> {
  const code = nettoyer(saisie);

  if (code.length !== LONGUEUR_CODE && code !== CODE_EXEMPLE) {
    afficher('tpl-incomplet');
    return;
  }

  champ.value = formater(code);
  // L'adresse reflète le code vérifié : elle peut être partagée telle quelle.
  if (location.hash.slice(1) !== code) history.replaceState(null, '', `#${code}`);

  afficher('tpl-chargement');
  const resultat = await chercher(code);

  if (resultat.etat === 'reseau') {
    afficher('tpl-reseau');
    return;
  }
  if (resultat.etat === 'inconnue') {
    afficher('tpl-inconnue').querySelector('[data-code]')!.textContent = formater(code);
    return;
  }

  const d = resultat.data;
  const bloc = afficher('tpl-authentique');
  const dl = bloc.querySelector<HTMLElement>('[data-details]')!;
  // Les libellés suivent la langue de la page ; les valeurs restent celles du fichier JSON.
  ajouterLigne(dl, 'Document', d.type);
  ajouterLigne(dl, t('Bénéficiaire', 'Holder'), d.beneficiaire);
  if (AFFICHER_NAISSANCE) ajouterLigne(dl, t('Né(e)', 'Born'), d.naissance);
  ajouterLigne(dl, t('Formation', 'Training'), d.formation);
  ajouterLigne(dl, t('Période', 'Period'), d.periode);
  ajouterLigne(dl, t('Délivrée', 'Issued'), d.delivree);
  ajouterLigne(dl, t('Signataire', 'Signed by'), d.signataire);
  ajouterLigne(dl, 'Code', formater(code));
  if (d.exemple === true) bloc.querySelector<HTMLElement>('[data-demo]')!.hidden = false;
}

/* ---------- Fermer un message d'erreur (croix rouge, ou touche Échap) ---------- */
function fermerMessage(): void {
  if (!sortie.querySelector('[data-close]')) return;
  sortie.replaceChildren();
  // Le code refusé ne doit pas revenir au rechargement de la page.
  if (location.hash) history.replaceState(null, '', location.pathname);
  champ.focus();
}
sortie.addEventListener('click', (e) => {
  if ((e.target as Element).closest('[data-close]')) fermerMessage();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') fermerMessage();
});

/* ---------- Bouton « Retour » ----------
   Venu d'une page du site : on revient exactement où l'on était (historique).
   Venu d'un QR code ou d'un lien extérieur : le lien mène à l'accueil. */
document.querySelector<HTMLAnchorElement>('[data-back]')?.addEventListener('click', (e) => {
  const depuisLeSite = document.referrer !== '' && new URL(document.referrer).origin === location.origin;
  if (depuisLeSite && history.length > 1) {
    e.preventDefault();
    history.back();
  }
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  void verifier(champ.value);
});

const depuisHash = (): void => {
  const code = nettoyer(location.hash.slice(1));
  if (code) void verifier(code);
};
initChangementLangue();
window.addEventListener('hashchange', depuisHash);
depuisHash();
