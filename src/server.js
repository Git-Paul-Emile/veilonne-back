import app from './app.js';
import { env } from './config/env.js';
import { verifyMailer } from './services/mailer.service.js';

const server = app.listen(env.PORT, () => {
  console.log(`🚀 API Veilonne démarrée sur http://localhost:${env.PORT} (${env.NODE_ENV})`);
  verifyMailer();
});

/**
 * Arrêt propre (graceful shutdown) : on laisse les requêtes en cours
 * se terminer avant de couper — important pour ne pas perdre un
 * envoi d'email en plein vol lors d'un redéploiement.
 */
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    console.log(`\n${signal} reçu, arrêt du serveur...`);
    server.close(() => process.exit(0));
  });
}
