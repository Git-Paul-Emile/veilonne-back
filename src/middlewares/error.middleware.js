import { env } from '../config/env.js';

/** 404 — route inconnue */
export function notFound(req, res) {
  res.status(404).json({ success: false, message: 'Ressource introuvable.' });
}

/**
 * Gestionnaire d'erreurs central d'Express (signature à 4 arguments).
 * En production on ne renvoie JAMAIS le détail technique au client
 * (fuite d'informations) — il part dans les logs serveur.
 */
export function errorHandler(err, req, res, _next) {
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} →`, err);

  res.status(err.status || 500).json({
    success: false,
    message: "Une erreur est survenue lors de l'envoi. Réessayez plus tard.",
    ...(env.isProd ? {} : { detail: err.message }),
  });
}
