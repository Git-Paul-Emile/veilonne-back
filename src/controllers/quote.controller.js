import { quoteSchema } from '../validators/quote.schema.js';
import { sendQuoteEmails } from '../services/mailer.service.js';

/**
 * POST /api/quote
 * Reçoit une demande de devis, la valide, envoie les emails.
 */
export async function createQuote(req, res, next) {
  try {
    const result = quoteSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides.',
        errors: result.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      });
    }

    const data = result.data;

    // Honeypot rempli = bot. On répond "succès" pour ne pas donner
    // d'indice au bot, mais on n'envoie rien.
    if (data.website) {
      return res.status(200).json({ success: true });
    }

    await sendQuoteEmails(data);

    return res.status(200).json({
      success: true,
      message: 'Votre demande a bien été envoyée.',
    });
  } catch (err) {
    next(err); // délégué au middleware d'erreur central
  }
}
