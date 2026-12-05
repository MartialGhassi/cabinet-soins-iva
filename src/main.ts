// Page d'accueil : menu mobile, apparition des sections, animation des prestations, carte à la demande, année du footer.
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

/* ---------- Apparition douce au défilement ---------- */
// On ne masque que les sections encore sous l'écran au chargement :
// rien de ce qui est déjà visible ne clignote, rien n'est caché sans JS.
function initApparition(): void {
  if (reduitMouvement || !('IntersectionObserver' in window)) return;

  const observateur = new IntersectionObserver(
    (entrees) => {
      for (const entree of entrees) {
        if (!entree.isIntersecting) continue;
        entree.target.classList.replace('reveal-pending', 'reveal-done');
        observateur.unobserve(entree.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );

  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight) {
      el.classList.add('reveal-pending');
      observateur.observe(el);
    }
  });
}

/* ---------- Prestations : cartes en cascade + tracé des icônes ---------- */
// Comme pour l'apparition : rien n'est masqué sans JS, ni si la grille est déjà à l'écran.
function initCartes(): void {
  const grille = document.querySelector<HTMLElement>('[data-anim-cards]');
  if (!grille || reduitMouvement || !('IntersectionObserver' in window)) return;
  if (grille.getBoundingClientRect().top < window.innerHeight) return;

  grille.querySelectorAll<HTMLElement>('.card').forEach((carte, i) => {
    carte.style.setProperty('--i', String(i)); // décalage de la cascade
    // pathLength=1 : chaque trait d'icône mesure « 1 », ce qui permet de le dessiner en CSS.
    carte.querySelectorAll('.card__icon svg > *').forEach((forme) => forme.setAttribute('pathLength', '1'));
  });
  grille.classList.add('anim-pending');

  const observateur = new IntersectionObserver(
    ([entree]) => {
      if (!entree?.isIntersecting) return;
      grille.classList.replace('anim-pending', 'anim-in');
      observateur.disconnect();
    },
    { rootMargin: '0px 0px -15% 0px' },
  );
  observateur.observe(grille);
}

/* ---------- Carte Google Maps chargée à la demande ---------- */
function initCarte(): void {
  const conteneur = document.querySelector<HTMLElement>('[data-map]');
  const bouton = document.querySelector<HTMLButtonElement>('[data-map-button]');
  const src = conteneur?.dataset.src;
  if (!conteneur || !bouton || !src) return;

  bouton.hidden = false;
  bouton.addEventListener('click', () => {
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
initApparition();
initCartes();
initCarte();
initAnnee();
