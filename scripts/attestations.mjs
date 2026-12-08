// Pré-build (lancé par « npm run build » via le script npm « prebuild »).
// Copie les attestations réelles dans public/v/ pour que Vite les mette dans dist/v/.
// Les attestations ne sont JAMAIS dans Git (dépôt public) : elles viennent d'une source privée.
//
// Sources lues, dans cet ordre (les fichiers d'un même code se remplacent) :
//   1. /etc/secrets/           Secret Files de Render
//   2. racine du projet        Render y copie aussi les Secret Files (services non Docker)
//   3. attestations-privees/   dossier local du développeur (ignoré par Git)
//   4. $ATTESTATIONS_DIR       dossier au choix (facultatif)
// Seuls les fichiers nommés <CODE>.json ou attestation-<CODE>.json (CODE = 8 caractères
// A-Z/0-9) sont lus. Dans Render, nommer le Secret File attestation-<CODE>.json.
//
// Si ATTESTATIONS_OBLIGATOIRES=1 (réglé dans render.yaml) et qu'aucune attestation
// n'est trouvée, le build échoue : mieux vaut garder l'ancienne version en ligne que
// publier un site où les QR codes imprimés répondent « non reconnue ».
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const RACINE = resolve(import.meta.dirname, '..');
const DESTINATION = join(RACINE, 'public', 'v');
// Render exige qu'un Secret File commence par une lettre : « 4E9DR8RH.json » y est refusé.
// On accepte donc aussi le préfixe « attestation- » (attestation-4E9DR8RH.json) ; le fichier
// publié reste v/<CODE>.json : l'adresse des QR codes imprimés ne change pas.
const NOM_VALIDE = /^(?:attestation-)?([A-Z0-9]{8})\.json$/;
const CHAMPS_OBLIGATOIRES = ['code', 'type', 'beneficiaire', 'formation', 'periode', 'delivree'];

const sources = [
  '/etc/secrets',
  RACINE,
  join(RACINE, 'attestations-privees'),
  process.env.ATTESTATIONS_DIR,
].filter((d) => d && existsSync(d));

/** Lit et contrôle un fichier ; renvoie le texte JSON normalisé, ou lève une erreur claire. */
function lire(chemin, nomFichier) {
  const code = NOM_VALIDE.exec(nomFichier)[1];
  let data;
  try {
    data = JSON.parse(readFileSync(chemin, 'utf8'));
  } catch {
    throw new Error(`${nomFichier} : JSON invalide`);
  }
  for (const champ of CHAMPS_OBLIGATOIRES) {
    if (typeof data[champ] !== 'string' || !data[champ].trim()) {
      throw new Error(`${nomFichier} : champ « ${champ} » manquant`);
    }
  }
  // verif.ts refuse un fichier dont le code interne diffère du nom : on le détecte dès le build.
  if (data.code.toUpperCase().replace(/[^A-Z0-9]/g, '') !== code) {
    throw new Error(`${nomFichier} : le champ code (« ${data.code} ») ne correspond pas au nom du fichier`);
  }
  return { code, json: JSON.stringify(data, null, 2) + '\n' };
}

const attestations = new Map();
for (const dossier of sources) {
  for (const nom of readdirSync(dossier)) {
    if (!NOM_VALIDE.test(nom)) continue;
    const { code, json } = lire(join(dossier, nom), nom);
    attestations.set(code, json);
  }
}

// public/v/ est un dossier généré : on le vide (sauf l'exemple versionné) pour qu'une
// attestation retirée de la source disparaisse aussi du site.
mkdirSync(DESTINATION, { recursive: true });
for (const nom of readdirSync(DESTINATION)) {
  if (nom !== 'EXEMPLE.json') rmSync(join(DESTINATION, nom), { recursive: true, force: true });
}
for (const [code, json] of attestations) {
  writeFileSync(join(DESTINATION, `${code}.json`), json);
}

// On n'affiche que le nombre, jamais les noms (les journaux de build Render sont consultables).
console.log(`[attestations] ${attestations.size} attestation(s) copiée(s) dans public/v/`);

if (attestations.size === 0 && process.env.ATTESTATIONS_OBLIGATOIRES === '1') {
  console.error('[attestations] Aucune attestation trouvée alors que ATTESTATIONS_OBLIGATOIRES=1 : build arrêté.');
  process.exit(1);
}
