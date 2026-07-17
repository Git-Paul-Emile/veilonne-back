import { Resend } from 'resend';
import { env } from '../config/env.js';
import { renderQuoteEmail, renderQuoteConfirmation } from '../emails/render.jsx';

/**
 * Envoi via l'API HTTP Resend (https://resend.com/docs/api-reference/emails/send-email).
 * Passe par HTTPS (port 443), jamais bloqué par un hébergeur — contrairement
 * au SMTP, dont les ports sortants sont filtrés sur certaines plateformes
 * (ex. Render gratuit). Fonctionne à l'identique en local et en production.
 */
const resend = new Resend(env.RESEND_API_KEY);

async function send({ to, toName, replyTo, replyToName, subject, html, text }) {
  const { error } = await resend.emails.send({
    from: `${env.MAIL_FROM_NAME} <${env.MAIL_FROM}>`,
    to: toName ? `${toName} <${to}>` : to,
    ...(replyTo ? { replyTo: replyToName ? `${replyToName} <${replyTo}>` : replyTo } : {}),
    subject,
    html,
    text,
  });

  if (error) {
    throw new Error(`Resend API : ${error.message || JSON.stringify(error)}`);
  }
}

/**
 * Vérifie l'accès à l'API Resend au démarrage du serveur (fail fast :
 * mieux vaut le savoir tout de suite qu'au premier devis perdu).
 */
export async function verifyMailer() {
  try {
    const { data, error } = await resend.domains.list();
    if (error) throw new Error(error.message || JSON.stringify(error));

    const domain = env.MAIL_FROM.split('@')[1];
    const match = data?.data?.find((d) => d.name === domain);

    if (!match) {
      console.warn(`⚠️  Domaine "${domain}" introuvable sur Resend. Ajoutez-le sur resend.com/domains.`);
    } else if (match.status !== 'verified') {
      console.warn(`⚠️  Domaine "${domain}" présent sur Resend mais statut "${match.status}" (pas encore vérifié).`);
    } else {
      console.log(`✅ Resend prêt (domaine "${domain}" vérifié)`);
    }
  } catch (err) {
    console.error(`⚠️  API Resend injoignable : ${err.message}`);
    console.error('   Vérifiez RESEND_API_KEY dans les variables d\'environnement');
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

  const internal = await renderQuoteEmail({ ...data, receivedAt, logoSrc: env.LOGO_URL });

  await send({
    to: env.MAIL_TO,
    replyTo: data.email,
    replyToName: data.fullName,
    subject: `Demande de devis — ${data.fullName}${data.service ? ` (${data.service})` : ''}`,
    html: internal.html,
    text: internal.text,
  });

  try {
    const confirmation = await renderQuoteConfirmation({ ...data, logoSrc: env.LOGO_URL });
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
