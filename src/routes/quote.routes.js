import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createQuote } from '../controllers/quote.controller.js';

/**
 * Rate limiting spécifique au formulaire : 5 demandes / 15 min / IP.
 * Un humain n'envoie pas 6 devis en 15 minutes ; un bot, si.
 * Protège aussi le quota SMTP et la réputation du domaine.
 */
const quoteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop de demandes. Réessayez dans quelques minutes.',
  },
});

const router = Router();

router.post('/', quoteLimiter, createQuote);

export default router;
