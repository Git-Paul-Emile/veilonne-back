import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import quoteRoutes from './routes/quote.routes.js';
import { notFound, errorHandler } from './middlewares/error.middleware.js';

/**
 * Assemblage de l'application Express (architecture en couches) :
 *
 *   routes → controllers → services → emails/templates
 *
 * app.js ne fait que composer les middlewares et les routes ;
 * la logique métier vit dans les services (Single Responsibility).
 */
const app = express();

// Derrière un reverse proxy (Apache/Nginx en prod), fait confiance
// au header X-Forwarded-For pour que le rate limiting voie la vraie IP.
app.set('trust proxy', 1);

// Headers de sécurité HTTP (X-Content-Type-Options, HSTS, etc.)
app.use(helmet());

// CORS : seules les origines listées dans .env peuvent appeler l'API.
app.use(
  cors({
    origin(origin, callback) {
      // Autorise les requêtes sans Origin (curl, healthchecks, server-to-server)
      if (!origin || env.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origine non autorisée : ${origin}`));
    },
    methods: ['POST', 'GET', 'OPTIONS'],
  })
);

// Limite la taille du body : personne n'a besoin d'un devis de 10 Mo.
app.use(express.json({ limit: '50kb' }));

// Healthcheck pour le monitoring / l'hébergeur
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.use('/api/quote', quoteRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
