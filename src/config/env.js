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

  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number(),
  SMTP_SECURE: z
    .string()
    .transform((v) => v === 'true')
    .default('true'),
  // Login SMTP : pas forcément un email (Brevo fournit parfois un
  // identifiant technique du type 9xxxxx001@smtp-brevo.com, LWS
  // utilise l'adresse complète) — on exige juste une valeur non vide.
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),

  MAIL_FROM_NAME: z.string().default('Veilonne Group'),
  MAIL_FROM: z.string().email(),
  MAIL_TO: z.string().email(),

  /**
   * Fournisseur d'envoi :
   * - 'smtp'  : Nodemailer via le SMTP LWS (dev local, hébergeurs qui
   *             autorisent le port 465)
   * - 'brevo' : API HTTP Brevo (production sur Render : les ports SMTP
   *             sortants y sont bloqués sur le plan gratuit, l'API
   *             passe par HTTPS/443 qui, lui, est toujours ouvert)
   */
  MAIL_PROVIDER: z.enum(['smtp', 'brevo']).default('smtp'),
  BREVO_API_KEY: z.string().optional().default(''),
  // URL publique du logo pour les emails envoyés via Brevo
  // (l'API HTTP ne gère pas les images inline cid: comme le SMTP)
  LOGO_URL: z.string().url().default('https://www.veilonne.com/logo-email.png'),
}).superRefine((data, ctx) => {
  if (data.MAIL_PROVIDER === 'brevo' && !data.BREVO_API_KEY) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['BREVO_API_KEY'],
      message: "BREVO_API_KEY est obligatoire quand MAIL_PROVIDER=brevo",
    });
  }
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
