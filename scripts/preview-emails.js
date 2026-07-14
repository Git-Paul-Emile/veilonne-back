import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderQuoteEmail, renderQuoteConfirmation } from '../src/emails/render.jsx';

/**
 * Génère les templates en HTML dans back/previews/ pour les
 * visualiser dans un navigateur sans envoyer d'email.
 *
 *   npm run email:preview
 *
 * Le logo cid: ne s'affiche que dans un vrai client mail ; pour la
 * préversion on le remplace par le fichier local encodé en base64.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../previews');
fs.mkdirSync(outDir, { recursive: true });

const logoB64 = fs.readFileSync(path.resolve(__dirname, '../assets/logo.png')).toString('base64');
const logoSrc = `data:image/png;base64,${logoB64}`;

const sample = {
  fullName: 'Jean Dupont',
  email: 'jean.dupont@example.com',
  phone: '+241 74 00 00 00',
  company: 'Dupont Import SARL',
  service: 'Sourcing & Importation Chine',
  message:
    'Bonjour,\n\nNous souhaitons importer 2 conteneurs de matériel BTP depuis la Chine vers Libreville. Pouvez-vous nous établir un devis incluant le sourcing fournisseur et le transit ?\n\nCordialement.',
  receivedAt: '14 juillet 2026 à 10:30',
  logoSrc,
};

const internal = await renderQuoteEmail(sample);
fs.writeFileSync(path.join(outDir, 'quote-internal.html'), internal.html);

const confirmation = await renderQuoteConfirmation(sample);
fs.writeFileSync(path.join(outDir, 'quote-confirmation.html'), confirmation.html);

console.log(`✅ Préversions générées dans ${outDir}`);
