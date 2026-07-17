import 'dotenv/config';
import { z } from 'zod';

/**
 * Validation des variables d'environnement au démarrage.
 * Si une variable obligatoire manque, le serveur refuse de démarrer
 * avec un message clair — plutôt que d'échouer silencieusement au
 * premier envoi d'email (fail fast).
 */
const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CORS_ORIGINS: z.string().min(1),

  // Clé API Resend (https://resend.com/api-keys). Même variable en local
  // et en production : l'API HTTP (443) fonctionne partout, contrairement
  // au SMTP qui est bloqué sur certains hébergeurs (ex. Render gratuit).
  RESEND_API_KEY: z.string().min(1, 'RESEND_API_KEY est obligatoire.').startsWith('re_', "RESEND_API_KEY doit commencer par 're_' (clé API Resend)."),

  // L'adresse "from" doit appartenir à un domaine vérifié dans Resend
  // (onglet Domains) — sinon l'envoi échoue en dehors du sandbox.
  MAIL_FROM_NAME: z.string().default('Veilonne Group'),
  MAIL_FROM: z.string().email(),
  MAIL_TO: z.string().email(),

  // URL publique du logo (l'API HTTP Resend n'affiche pas les images
  // inline cid:, elle nécessite une URL accessible depuis Internet).
  LOGO_URL: z.string().url().default('https://www.veilonne.com/logo-email.png'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Configuration invalide (.env) :');
  for (const issue of parsed.error.issues) {
    console.error(`   - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGINS.split(',').map((o) => o.trim()),
  isProd: parsed.data.NODE_ENV === 'production',
};
