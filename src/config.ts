// Source unique des informations du cabinet.
// Utilisée par le TypeScript (import) ET par le HTML : vite.config.ts remplace
// les jetons {{cle}} des pages par les valeurs de `jetonsHtml` ci-dessous.
// Toute valeur marquée « À CONFIRMER » renvoie aux questions ouvertes de CLAUDE.md §9.

export const CABINET = {
  /** Graphie à confirmer par la cliente (I.V.A, IVA ou CSIVA ?) — CLAUDE.md §9.1 */
  nom: 'Cabinet de soins I.V.A',
  domaine: 'cabinetdesoinsiva.com',
  email: 'cabinetdesoinsiva@gmail.com',

  /** Numéro principal : appels et WhatsApp */
  telephone: { e164: '+237695968835', affiche: '695 96 88 35' },
  /** Second numéro. Libellé « fixe » non confirmé (CLAUDE.md §9.5) : on dit « second numéro ». */
  telephone2: { e164: '+237677979130', affiche: '677 97 91 30' },
  /** Lien direct (sans la redirection de wa.me : ~0,8 s gagnée, mesuré le 08/12/2026). Ouvre l'app sur mobile. */
  whatsapp: 'https://api.whatsapp.com/send/?phone=237695968835',

  adresse: {
    rue: 'Entre le pont Bonabassem et Sable Bonabo, Bépanda TSF',
    /** Version anglaise de la rue, pour /en/ (traduction à faire relire) */
    rueEn: 'Between the Bonabassem bridge and Sable Bonabo, Bépanda TSF',
    quartier: 'Deido',
    ville: 'Douala',
    region: 'Littoral',
    bp: '7504',
    pays: 'CM',
  },
  carte: 'https://www.google.com/maps/search/?api=1&query=Pont+Bonabassem+Douala',

  arrete: 'N° 336/A/MINSANTE/SG/DOST/SDSSP/SVDS',
} as const;

export const URL_SITE = `https://${CABINET.domaine}/`;

/** Lien `tel:` à partir d'un numéro E.164 */
export const lienTel = (e164: string): string => `tel:${e164}`;

/** Données Schema.org (reprises de l'ancien site). */
function jsonLd(): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    name: CABINET.nom,
    url: URL_SITE,
    logo: `${URL_SITE}img/logo.svg`,
    image: `${URL_SITE}img/equipe-1280.webp`,
    email: CABINET.email,
    telephone: [CABINET.telephone.e164, CABINET.telephone2.e164],
    address: {
      '@type': 'PostalAddress',
      streetAddress: CABINET.adresse.rue,
      addressLocality: CABINET.adresse.ville,
      addressRegion: CABINET.adresse.region,
      postOfficeBoxNumber: CABINET.adresse.bp,
      addressCountry: CABINET.adresse.pays,
    },
    medicalSpecialty: ['PrimaryCare', 'Obstetric', 'Pediatric'],
    // openingHoursSpecification volontairement absent : 7j/7 non confirmé (CLAUDE.md §9.2).
  };
  // `<` échappé pour qu'aucune valeur ne puisse fermer la balise <script>.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Jetons disponibles dans les pages HTML (fr et en), sous la forme {{cle}}. */
export const jetonsHtml: Record<string, string> = {
  nom: CABINET.nom,
  urlSite: URL_SITE,
  email: CABINET.email,
  tel: lienTel(CABINET.telephone.e164),
  telAffiche: CABINET.telephone.affiche,
  tel2: lienTel(CABINET.telephone2.e164),
  tel2Affiche: CABINET.telephone2.affiche,
  whatsapp: CABINET.whatsapp,
  urlSiteEn: `${URL_SITE}en/`,
  adresse: `${CABINET.adresse.rue}, ${CABINET.adresse.quartier}, ${CABINET.adresse.ville}`,
  adresseEn: `${CABINET.adresse.rueEn}, ${CABINET.adresse.quartier}, ${CABINET.adresse.ville}`,
  bp: `BP ${CABINET.adresse.bp} ${CABINET.adresse.ville}`,
  carte: CABINET.carte,
  // Pour l'affichage : « N° » reste collé au numéro (espace insécable) et la ligne peut se
  // couper après chaque « / » (espace sans largeur, invisible), sinon il dépasse sur mobile.
  arrete: CABINET.arrete.replace('N° ', 'N°\u00A0').replaceAll('/', '/\u200B'),
  jsonLd: jsonLd(),
};
