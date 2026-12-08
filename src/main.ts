// Page d'accueil : menu mobile, carte à la demande, année du footer.
// Pas d'animation au défilement : le contenu est visible tout de suite (décision du 08/12/2026).
// Le contenu est déjà dans le HTML : ce script n'ajoute que du confort.
// Si JS est désactivé ou plante, la page reste complète et utilisable.
import '@fontsource/lexend/latin-400.css';
import '@fontsource/lexend/latin-700.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import { initChangementLangue, t } from './langue.ts';

const reduitMouvement = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Menu mobile ---------- */
function initMenu(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const bouton = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  if (!header || !bouton) return;

  header.classList.add('has-menu');
  bouton.hidden = false;

  const ouvrir = (ouvert: boolean): void => {
    header.classList.toggle('is-open', ouvert);
    bouton.setAttribute('aria-expanded', String(ouvert));
  };

  bouton.addEventListener('click', () => ouvrir(!header.classList.contains('is-open')));
  // Un lien choisi referme le menu.
  header.querySelectorAll('.site-nav a').forEach((a) => a.addEventListener('click', () => ouvrir(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) {
      ouvrir(false);
      bouton.focus();
    }
  });
}

/* ---------- Carte Google Maps chargée à la demande ---------- */
function initCarte(): void {
  const conteneur = document.querySelector<HTMLElement>('[data-map]');
  const bouton = document.querySelector<HTMLButtonElement>('[data-map-button]');
  const src = conteneur?.dataset.src;
  if (!conteneur || !bouton || !src) return;

  // La note « Google Maps peut déposer des cookies » n'a de sens qu'avec le bouton.
  const note = document.querySelector<HTMLElement>('[data-map-note]');
  bouton.hidden = false;
  if (note) note.hidden = false;
  bouton.addEventListener('click', () => {
    if (note) note.hidden = true;
    const iframe = document.createElement('iframe');
    iframe.className = 'map__frame';
    iframe.src = src;
    iframe.title = t('Carte : situation du cabinet à Douala', 'Map: location of the clinic in Douala');
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    conteneur.append(iframe);
    bouton.hidden = true; // la carte est affichée : le bouton n'a plus d'utilité
    iframe.scrollIntoView({ behavior: reduitMouvement ? 'auto' : 'smooth', block: 'center' });
  });
}

/* ---------- Année du pied de page ---------- */
function initAnnee(): void {
  const annee = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = annee));
}

initMenu();
initChangementLangue();
initCarte();
initAnnee();
