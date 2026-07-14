import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { renderQuoteEmail, renderQuoteConfirmation } from '../emails/render.jsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_PATH = path.resolve(__dirname, '../../assets/logo.png');

/**
 * Transport SMTP unique (singleton) : Nodemailer gère un pool de
 * connexions, inutile d'en recréer un à chaque envoi.
 *
 * Port 465 = connexion chiffrée SSL/TLS dès l'ouverture (secure: true).
 * Port 587 = connexion en clair puis chiffrement STARTTLS (secure: false).
 */
export const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

/**
 * Vérifie la connexion SMTP au démarrage du serveur (fail fast :
 * mieux vaut le savoir tout de suite qu'au premier devis perdu).
 */
export async function verifySmtp() {
  try {
    await transporter.verify();
    console.log(`✅ SMTP prêt (${env.SMTP_HOST}:${env.SMTP_PORT})`);
  } catch (err) {
    console.error(`⚠️  SMTP injoignable : ${err.message}`);
    console.error('   Vérifiez SMTP_HOST / SMTP_PORT / identifiants dans .env');
  }
}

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

  const internal = await renderQuoteEmail({ ...data, receivedAt });

  await transporter.sendMail({
    from: `"${env.MAIL_FROM_NAME}" <${env.MAIL_FROM}>`,
    to: env.MAIL_TO,
    replyTo: `"${data.fullName}" <${data.email}>`,
    subject: `Demande de devis — ${data.fullName}${data.service ? ` (${data.service})` : ''}`,
    html: internal.html,
    text: internal.text,
    attachments: [logoAttachment],
  });

  try {
    const confirmation = await renderQuoteConfirmation(data);
    await transporter.sendMail({
      from: `"${env.MAIL_FROM_NAME}" <${env.MAIL_FROM}>`,
      to: `"${data.fullName}" <${data.email}>`,
      subject: 'Votre demande de devis a bien été reçue — Veilonne Group',
      html: confirmation.html,
      text: confirmation.text,
      attachments: [logoAttachment],
    });
  } catch (err) {
    console.warn(`⚠️  Confirmation client non envoyée (${data.email}) : ${err.message}`);
  }
}
