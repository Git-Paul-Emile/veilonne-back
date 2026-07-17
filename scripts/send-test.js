import { sendQuoteEmails } from '../src/services/mailer.service.js';

/**
 * Envoie une vraie demande de devis de test via Resend.
 *
 *   npm run email:test
 *
 * Vérifiez ensuite la boîte sales@veilonne.com et apeckouet@gmail.com.
 */
console.log('Envoi du devis de test...');

await sendQuoteEmails({
  fullName: 'A. Peckouet',
  email: 'apeckouet@gmail.com', // client de test : reçoit la confirmation
  phone: '+241 74 95 68 36',
  company: 'Test client',
  service: 'Importation produits',
  message: 'Ceci est un devis de test envoyé par le backend (Resend + React Email).',
});

console.log('✅ Emails envoyés : devis → sales@veilonne.com, confirmation → apeckouet@gmail.com');
process.exit(0);
