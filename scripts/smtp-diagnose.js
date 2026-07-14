import 'dotenv/config';
import nodemailer from 'nodemailer';

/**
 * Diagnostic SMTP : teste l'authentification sur les combinaisons
 * courantes (LWS) et indique laquelle fonctionne.
 *
 *   npm run email:diagnose
 */
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;

console.log(`Utilisateur : ${user}`);
console.log(`Mot de passe : ${pass ? `${pass.length} caractères (${pass[0]}...${pass.at(-1)})` : 'MANQUANT'}\n`);

const combos = [
  { host: 'mail.veilonne.com', port: 465, secure: true, label: '465 SSL, AUTH PLAIN' },
  { host: 'mail.veilonne.com', port: 465, secure: true, authMethod: 'LOGIN', label: '465 SSL, AUTH LOGIN' },
  { host: 'mail.veilonne.com', port: 587, secure: false, label: '587 STARTTLS, AUTH PLAIN' },
  { host: 'mail.veilonne.com', port: 587, secure: false, authMethod: 'LOGIN', label: '587 STARTTLS, AUTH LOGIN' },
  { host: 'mail93.lwspanel.com', port: 465, secure: true, label: 'mail93 465 SSL, AUTH PLAIN' },
  { host: 'mail93.lwspanel.com', port: 465, secure: true, authMethod: 'LOGIN', label: 'mail93 465 SSL, AUTH LOGIN' },
  { host: 'mail93.lwspanel.com', port: 587, secure: false, label: 'mail93 587 STARTTLS, AUTH PLAIN' },
];

let found = false;
for (const c of combos) {
  process.stdout.write(`→ ${c.host}:${c.port} (${c.label}) ... `);
  const t = nodemailer.createTransport({
    host: c.host,
    port: c.port,
    secure: c.secure,
    auth: { user, pass },
    ...(c.authMethod ? { authMethod: c.authMethod } : {}),
    connectionTimeout: 10000,
  });
  try {
    await t.verify();
    console.log('✅ AUTHENTIFICATION OK');
    console.log(`\nMettez dans .env :\n  SMTP_HOST=${c.host}\n  SMTP_PORT=${c.port}\n  SMTP_SECURE=${c.secure}${c.authMethod ? `\n(+ authMethod: '${c.authMethod}' à ajouter dans mailer.service.js — dites-le moi, je l'ajoute)` : ''}`);
    found = true;
    break;
  } catch (err) {
    console.log(`❌ ${err.responseCode || ''} ${err.message.split('\n')[0]}`);
  }
}

if (!found) {
  console.log(`
Aucune combinaison n'a fonctionné. Le mot de passe est très
probablement incorrect. Vérifiez :
1. Connectez-vous au webmail avec EXACTEMENT ces identifiants :
   https://mail.veilonne.com/roundcube/
   Si la connexion échoue là aussi → réinitialisez le mot de passe
   de sales@veilonne.com dans le panel LWS (section Emails).
2. Attention aux caractères invisibles (espace collé en copiant).
3. Mettez le nouveau mot de passe dans back/.env (SMTP_PASS=...).`);
}
process.exit(0);
