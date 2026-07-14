import { z } from 'zod';

/**
 * Schéma de validation d'une demande de devis.
 *
 * Ne jamais faire confiance aux données du client : le front valide
 * pour l'UX, le back valide pour la sécurité (la validation front est
 * contournable avec un simple curl).
 *
 * `website` est un champ "honeypot" : invisible pour un humain
 * (caché en CSS côté front), mais rempli par les bots de spam.
 * S'il contient quelque chose → spam.
 */
export const quoteSchema = z.object({
  fullName: z
    .string({ required_error: 'Le nom est obligatoire.' })
    .trim()
    .min(2, 'Le nom doit contenir au moins 2 caractères.')
    .max(120, 'Le nom est trop long.'),
  email: z
    .string({ required_error: "L'email est obligatoire." })
    .trim()
    .email('Adresse email invalide.')
    .max(254),
  phone: z
    .string({ required_error: 'Le téléphone est obligatoire.' })
    .trim()
    .min(6, 'Numéro de téléphone invalide.')
    .max(30, 'Numéro de téléphone invalide.')
    .regex(/^[+\d\s().-]+$/, 'Numéro de téléphone invalide.'),
  company: z.string().trim().max(150).optional().default(''),
  service: z.string().trim().max(150).optional().default(''),
  message: z.string().trim().max(5000, 'Le message est trop long.').optional().default(''),
  // Honeypot anti-spam : accepté tel quel ici, contrôlé dans le
  // controller. Le rejeter en validation renverrait une erreur 400
  // explicite qui révélerait le piège aux bots.
  website: z.string().max(500).optional().default(''),
});
