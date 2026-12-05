# CLAUDE.md — Site du Cabinet de soins I.V.A (Douala)

Brief de projet. Claude Code le lit au début de chaque session. Il prime sur toute
habitude « générique » de génération de site.

## 1. Contexte

- **Client** : Cabinet de soins I.V.A, Deido / Bépanda TSF, Douala (Cameroun).
  Promotrice : Mme NDONKENG TAKOUDJOU Yvette.
- **Autorisation** : Arrêté N° 336/A/MINSANTE/SG/DOST/SDSSP/SVDS. District de santé Deido,
  aire de santé d'Akwa-Nord, département du Wouri, région du Littoral, BP 7504 Douala.
- **Développeur** : Marxs (étudiant Wirtschaftsinformatik). Mission non facturée, sert de
  référence portfolio. Seuls domaine et hébergement sont à la charge de la cliente.
- **Point de départ** : un site statique existant (`index.html`, `verif.html`, `v/*.json`).
  On **reconstruit l'architecture**, on **garde le contenu**, les données Schema.org et le
  mécanisme de vérification.

## 2. Public et objectif

Visiteur type : une personne à Douala, sur un Android d'entrée de gamme, souvent en
extérieur, peu à l'aise avec l'informatique, qui veut **appeler** ou **écrire sur WhatsApp**.

Le site doit, dans cet ordre :
1. donner en une seconde : ouvert 24h/24, numéro, bouton WhatsApp, adresse ;
2. présenter les prestations ;
3. présenter la formation d'assistant(e) en cabinet médical ;
4. permettre de **vérifier une attestation** (lutte contre les faux).

Règle : toute information importante est atteignable en **un tap** depuis l'accueil.

## 3. Contenu (source de vérité)

- Nom affiché : **Cabinet de soins I.V.A** (avec points, comme sur le logo).
  Graphie à faire confirmer par la cliente ; centraliser le nom dans une constante.
- Horaires : **ouvert 24h/24** (deux équipes, jour et nuit). 7j/7 à confirmer.
- Téléphone / WhatsApp : **+237 695 96 88 35** (WhatsApp : `https://wa.me/237695968835`).
- Second numéro : +237 677 97 91 30 (libellé « fixe » à vérifier).
- E-mail : cabinetdesoinsiva@gmail.com
- Adresse : entre le pont Bonabassem et Sable Bonabo, Bépanda TSF, Deido, Douala.
- Prestations (10) : consultation générale ; consultation prénatale et maternité ;
  vaccination ; pédiatrie ; laboratoire d'analyses médicales ; petite chirurgie ;
  planning familial ; échographie ; IEC ; hospitalisation 24h/24.
  Liste à faire valider par la cliente avant mise en ligne.
- Domaine : **cabinetdesoinsiva.com** (déjà codé dans le générateur de QR et le sitemap).

## 4. Contraintes non négociables

1. **Compatibilité des QR codes déjà imprimés** : l'URL
   `https://cabinetdesoinsiva.com/verif.html#CODE` doit continuer à fonctionner.
   `verif.html` reste à la racine, et lit `v/<CODE>.json`.
2. **Aucune donnée personnelle dans Git** : les fichiers `v/*.json` (identité des
   stagiaires), les listes du personnel et leurs numéros ne sont jamais commités.
   `public/v/` est dans `.gitignore` ; seul un `v/EXEMPLE.json` fictif est versionné.
3. **Pas d'indexation** de `verif.html` ni de `v/` (`X-Robots-Tag: noindex`, `robots.txt`).
4. **Contenu en HTML statique** : les prestations sont écrites dans le HTML, pas
   injectées par JavaScript (référencement et affichage sans JS).
5. **Performance** : page d'accueil < 300 Ko transférés hors police ; images en WebP/AVIF
   avec `width`/`height` ; Lighthouse mobile ≥ 90 sur les quatre axes, mesuré et noté.
6. **Accessibilité** : HTML sémantique, focus visibles, contraste AA minimum,
   `prefers-reduced-motion` respecté, cibles tactiles ≥ 48 px.

## 5. Système de design

Palette tirée des pixels du logo (pétrole-turquoise, **pas** le bleu roi de l'ancien site) :

```css
:root{
  --petrol-900:#043E52;  /* pied de page, ombres       */
  --petrol-800:#034562;  /* couleur principale, titres */
  --blue-700:#044E74;    /* boutons pleins, liens      */
  --blue-500:#30769A;    /* états secondaires          */
  --cyan-300:#6FC4DE;    /* fonds de section           */
  --sun:#F2B632;         /* accent unique : Appeler, WhatsApp */
}
```

Contrastes vérifiés : `#034562`/blanc 10,34:1 ; `#044E74`/blanc 8,95:1 ;
`#034562` sur `#6FC4DE` 5,23:1 ; `#034562` sur `#F2B632` 5,67:1.
**Interdit : texte blanc sur `--sun` (1,82:1).** Texte sur ambre = `--petrol-800`.

- Beaucoup de blanc. Une seule famille typographique, deux graisses.
- Mouvement : apparition douce des sections au défilement (IntersectionObserver),
  transitions courtes sur les boutons. Rien qui bouge en continu, rien qui retarde la lecture.
- Mode sombre facultatif ; s'il existe, il réutilise les mêmes variables.
- Logo : redessin **fidèle** en SVG (anneau pétrole, disque cyan, croix bleue et blanche,
  forme blanche incurvée, « CABINET DE SOINS » en arc, « I.V.A » en bas). À valider par la
  cliente côte à côte avec l'original avant usage.

## 6. Stack et structure

**Vite + TypeScript + HTML/CSS, sans framework** (site vitrine = statique, rapide, indexable).

```
/
├─ index.html            accueil (une page, ancres)
├─ verif.html            vérification d'attestation
├─ src/
│  ├─ main.ts            menu mobile, animations, année du footer
│  ├─ verif.ts           lecture du code (#hash ou saisie), fetch v/<CODE>.json, 4 états
│  ├─ config.ts          nom, téléphones, WhatsApp, domaine : une seule source
│  └─ styles/            tokens.css, base.css, components.css
├─ public/
│  ├─ img/               images optimisées, logo.svg, favicons
│  ├─ v/                 (ignoré par Git) attestations JSON
│  └─ robots.txt, sitemap.xml
└─ vite.config.ts        build multi-pages (index + verif)
```

Composants : en-tête collant avec bouton « Appeler » ; héros (24h/24, Appeler, WhatsApp) ;
bande d'autorisation MINSANTÉ ; grille des prestations ; formation + encart vérification ;
vie du cabinet (galerie) ; contact + carte ; pied de page ; **bouton WhatsApp flottant**.

`verif.ts` gère les quatre cas existants : code incomplet, attestation authentique,
vérification impossible (réseau), attestation non reconnue.

## 7. Déploiement

- Dépôt GitHub de Marxs, **Render Static Site** : build `npm run build`, dossier `dist`.
- En-têtes `noindex` : Render ne lit pas le fichier `_headers` de Netlify ; les déclarer
  dans les réglages Render (*Headers*) ou un `render.yaml` (à vérifier dans la doc Render).
- Les attestations `v/*.json` étant hors Git, prévoir comment elles arrivent en production
  (question ouverte, voir §9).
- Domaine acheté **au nom et avec la carte de la cliente** ; HTTPS automatique (gratuit).

## 8. Hors périmètre (phase 1)

Application de saisie des dossiers patients, comptes utilisateurs, base de données,
génération de PDF pour le MINSANTÉ, registre d'attestations en ligne. Ce sont les phases 2–3,
avec Spring Boot + Vue. Ne rien en anticiper dans ce dépôt.

## 9. Questions ouvertes (ne pas inventer de réponse)

1. Graphie officielle : I.V.A, IVA ou CSIVA ?
2. Ouvert 7j/7, jours fériés compris ?
3. Page de vérification : afficher ou non date et lieu de naissance du stagiaire ?
4. Liste des prestations validée par la cliente.
5. Le 677 97 91 30 est-il vraiment un fixe ?
6. Comment publier une nouvelle attestation sans commiter de données personnelles ?

## 10. Méthode de travail avec Claude Code

- Marxs relit et comprend chaque fichier avant de le garder ; pas de code « boîte noire ».
- Petits commits, un sujet par commit.
- Tout ce qui est affirmé « fonctionne » est vérifié : `npm run build`, test manuel de
  `verif.html#EXEMPLE`, mesure Lighthouse mobile.
- Aucun texte de remplissage générique (« Votre santé, notre priorité ») : uniquement le
  contenu du §3.
