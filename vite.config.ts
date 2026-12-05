import { defineConfig, type Plugin } from 'vite';
import { jetonsHtml } from './src/config.ts';

/**
 * Remplace les jetons {{cle}} des pages HTML par les valeurs de src/config.ts.
 * Le contenu reste du HTML statique (indexable, lisible sans JS) tout en gardant
 * une seule source pour le nom, les numéros, etc.
 * Un jeton inconnu fait échouer le build : pas de « {{coquille}} » en production.
 */
function jetonsCabinet(): Plugin {
  return {
    name: 'jetons-cabinet',
    transformIndexHtml(html, ctx) {
      return html.replace(/\{\{(\w+)\}\}/g, (_tout, cle: string) => {
        const valeur = jetonsHtml[cle];
        if (valeur === undefined) {
          throw new Error(`Jeton inconnu {{${cle}}} dans ${ctx.path}`);
        }
        // Valeurs HTML-échappées, sauf le JSON-LD déjà sûr (voir config.ts).
        return cle === 'jsonLd' ? valeur : echapperHtml(valeur);
      });
    },
  };
}

function echapperHtml(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}

export default defineConfig({
  plugins: [jetonsCabinet()],
  build: {
    rollupOptions: {
      // Deux pages : verif.html reste à la racine (QR codes déjà imprimés).
      input: {
        index: 'index.html',
        verif: 'verif.html',
        // Version anglaise (même structure, textes traduits)
        en: 'en/index.html',
        enVerif: 'en/verif.html',
      },
    },
  },
});
