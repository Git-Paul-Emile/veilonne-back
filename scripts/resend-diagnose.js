import 'dotenv/config';
import { Resend } from 'resend';

/**
 * Diagnostic Resend : vérifie que la clé API est valide et que le
 * domaine d'envoi (MAIL_FROM) est bien vérifié.
 *
 *   npm run email:diagnose
 */
const apiKey = process.env.RESEND_API_KEY;
const from = process.env.MAIL_FROM || '';
const domain = from.split('@')[1];

console.log(`Clé API : ${apiKey ? `${apiKey.slice(0, 6)}...${apiKey.slice(-4)}` : 'MANQUANTE'}`);
console.log(`Domaine attendu : ${domain || 'MAIL_FROM non défini'}\n`);

if (!apiKey) {
  console.log('❌ RESEND_API_KEY manquante dans .env');
  process.exit(1);
}

const resend = new Resend(apiKey);
const { data, error } = await resend.domains.list();

if (error) {
  console.log(`❌ API Resend injoignable : ${error.message || JSON.stringify(error)}`);
  console.log('   Vérifiez que la clé API est correcte sur https://resend.com/api-keys');
  process.exit(1);
}

const domains = data?.data ?? [];

if (domains.length === 0) {
  console.log('⚠️  Aucun domaine enregistré sur ce compte Resend.');
  console.log('   Ajoutez-en un sur https://resend.com/domains');
  process.exit(1);
}

console.log('Domaines du compte :');
for (const d of domains) {
  const icon = d.status === 'verified' ? '✅' : '⚠️ ';
  console.log(`  ${icon} ${d.name} — statut : ${d.status}`);
}

const match = domains.find((d) => d.name === domain);
if (!match) {
  console.log(`\n❌ "${domain}" n'est pas enregistré sur ce compte Resend.`);
} else if (match.status !== 'verified') {
  console.log(`\n⚠️  "${domain}" est enregistré mais pas encore vérifié (statut : ${match.status}).`);
  console.log('   Vérifiez les enregistrements DNS (SPF/DKIM) dans le panel LWS,');
  console.log('   puis cliquez sur "Verify DNS Records" sur resend.com/domains.');
} else {
  console.log(`\n✅ Tout est prêt : "${domain}" est vérifié, les envois peuvent partir.`);
}

process.exit(0);
