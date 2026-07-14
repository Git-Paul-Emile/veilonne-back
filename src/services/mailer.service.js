import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { renderQuoteEmail, renderQuoteConfirmation } from '../emails/render.jsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_PATH = path.resolve(__dirname, '../../assets/logo.png');

/* ------------------------------------------------------------------ */
/* Provider 1 : SMTP (Nodemailer) — dev local / hébergeurs avec SMTP  */
/* ------------------------------------------------------------------ */

/**
 * Port 465 = connexion chiffrée SSL/TLS dès l'ouverture (secure: true).
 * Port 587 = connexion en clair puis chiffrement STARTTLS (secure: false).
 */
const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

/**
 * Pièce jointe inline du logo, référencée par cid: dans les templates.
 * contentDisposition 'inline' est indispensable : sans lui, certains
 * webmails (Roundcube notamment) traitent l'image comme une pièce
 * jointe classique et ne l'affichent pas dans le corps du message.
 */
const logoAttachment = {
  filename: 'logo.png',
  path: LOGO_PATH,
  cid: 'veilonne-logo',
  contentType: 'image/png',
  contentDisposition: 'inline',
};

async function sendViaSmtp({ to, toName, replyTo, replyToName, subject, html, text }) {
  await transporter.sendMail({
    from: `"${env.MAIL_FROM_NAME}" <${env.MAIL_FROM}>`,
    to: toName ? `"${toName}" <${to}>` : to,
    ...(replyTo ? { replyTo: `"${replyToName || replyTo}" <${replyTo}>` } : {}),
    subject,
    html,
    text,
    attachments: [logoAttachment],
  });
}

/* ------------------------------------------------------------------ */
/* Provider 2 : Brevo (API HTTP) — production sur Render              */
/* ------------------------------------------------------------------ */

/**
 * Envoi via l'API transactionnelle Brevo (https://developers.brevo.com).
 * Passe par HTTPS (port 443), jamais bloqué contrairement au SMTP.
 * Le logo est référencé par URL publique (LOGO_URL) car l'API HTTP
 * ne transporte pas d'images inline cid:.
 */
async function sendViaBrevo({ to, toName, replyTo, replyToName, subject, html, text }) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: env.MAIL_FROM_NAME, email: env.MAIL_FROM },
      to: [{ email: to, ...(toName ? { name: toName } : {}) }],
      ...(replyTo ? { replyTo: { email: replyTo, ...(replyToName ? { name: replyToName } : {}) } } : {}),
      subject,
      htmlContent: html,
      textContent: text,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Brevo API ${res.status} : ${body}`);
  }
}

/* ------------------------------------------------------------------ */
/* Façade commune                                                      */
/* ------------------------------------------------------------------ */

const send = env.MAIL_PROVIDER === 'brevo' ? sendViaBrevo : sendViaSmtp;

// En mode Brevo, les templates reçoivent l'URL publique du logo ;
// en mode SMTP ils gardent le défaut cid: (image embarquée).
const templateLogo = env.MAIL_PROVIDER === 'brevo' ? { logoSrc: env.LOGO_URL } : {};

/**
 * Vérifie le canal d'envoi au démarrage du serveur (fail fast :
 * mieux vaut le savoir tout de suite qu'au premier devis perdu).
 */
export async function verifyMailer() {
  if (env.MAIL_PROVIDER === 'brevo') {
    try {
      const res = await fetch('https://api.brevo.com/v3/account', {
        headers: { 'api-key': env.BREVO_API_KEY, Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const account = await res.json();
      console.log(`✅ Brevo prêt (compte : ${account.email})`);
    } catch (err) {
      console.error(`⚠️  API Brevo injoignable : ${err.message}`);
      console.error('   Vérifiez BREVO_API_KEY dans les variables d\'environnement');
    }
    return;
  }

  try {
    await transporter.verify();
    console.log(`✅ SMTP prêt (${env.SMTP_HOST}:${env.SMTP_PORT})`);
  } catch (err) {
    console.error(`⚠️  SMTP injoignable : ${err.message}`);
    console.error('   Vérifiez SMTP_HOST / SMTP_PORT / identifiants dans .env');
  }
}

/**
 * Envoie les deux emails d'une demande de devis :
 * 1. Notification interne à sales@veilonne.com (replyTo = client,
 *    pour répondre au client d'un simple "Répondre")
 * 2. Confirmation automatique au client
 *
 * La confirmation est "best effort" : si elle échoue (adresse client
 * invalide…), la demande reste considérée comme reçue puisque
 * l'email interne, lui, est parti.
 */
export async function sendQuoteEmails(data) {
  const receivedAt = new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Africa/Libreville',
  }).format(new Date());

  const internal = await renderQuoteEmail({ ...data, receivedAt, ...templateLogo });

  await send({
    to: env.MAIL_TO,
    replyTo: data.email,
    replyToName: data.fullName,
    subject: `Demande de devis — ${data.fullName}${data.service ? ` (${data.service})` : ''}`,
    html: internal.html,
    text: internal.text,
  });

  try {
    const confirmation = await renderQuoteConfirmation({ ...data, ...templateLogo });
    await send({
      to: data.email,
      toName: data.fullName,
      subject: 'Votre demande de devis a bien été reçue — Veilonne Group',
      html: confirmation.html,
      text: confirmation.text,
    });
  } catch (err) {
    console.warn(`⚠️  Confirmation client non envoyée (${data.email}) : ${err.message}`);
  }
}
