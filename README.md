# Veilonne — Backend API (devis)

API Node/Express qui reçoit les demandes de devis du site et les envoie par
email via le SMTP LWS (Nodemailer), avec des templates HTML React Email.

## Architecture (en couches)

```
src/
├── server.js              # Point d'entrée : démarre le serveur HTTP
├── app.js                 # Assemblage Express : middlewares + routes
├── config/env.js          # Chargement + validation des variables .env (zod)
├── routes/quote.routes.js # POST /api/quote (+ rate limiting 5 req/15min/IP)
├── controllers/           # Orchestration requête → validation → service
├── validators/            # Schémas zod (validation côté serveur)
├── services/mailer.service.js # Transport SMTP + envoi des emails
└── emails/                # Templates React Email
    ├── components/EmailLayout.jsx  # Layout commun (logo, footer, charte)
    ├── QuoteEmail.jsx              # Notification interne → sales@veilonne.com
    ├── QuoteConfirmation.jsx       # Confirmation automatique → client
    └── render.jsx                  # Rendu HTML + texte brut
```

Flux d'une demande : `Contact.jsx (front)` → `POST /api/quote` → validation
zod → honeypot anti-spam → `sendQuoteEmails()` → 2 emails (interne + client).

## Démarrage

```bash
cd back
npm install
npm run dev        # développement (rechargement auto)
npm start          # production
```

Le serveur écoute sur http://localhost:3001. Au démarrage, la connexion
SMTP est vérifiée (un ⚠️ s'affiche si les identifiants sont invalides).

## Scripts utiles

```bash
npm run email:preview   # génère les templates en HTML dans back/previews/
                        # (à ouvrir dans un navigateur, aucun email envoyé)
npm run email:test      # envoie un devis de test réel à sales@veilonne.com
```

## Configuration (.env)

Copier `.env.example` vers `.env` et renseigner le mot de passe SMTP.
`SMTP_HOST=mail.veilonne.com` / port 465 SSL (config LWS standard —
vérifiable dans le panel LWS, section "Emails" du domaine).

**Ne jamais committer `.env`** (déjà dans .gitignore) : il contient le mot
de passe de la boîte sales@veilonne.com.

## Sécurité en place

- **helmet** : headers HTTP de sécurité
- **CORS** restreint aux origines du site (variable `CORS_ORIGINS`)
- **Rate limiting** : 5 demandes / 15 min / IP sur /api/quote
- **Validation zod** côté serveur (le front est contournable)
- **Honeypot** : champ caché `website` ; s'il est rempli (bot), l'API
  répond "succès" sans rien envoyer
- **Body limité à 50 kb**

## Production sur Render : provider Brevo

Render (plan gratuit) bloque les ports SMTP sortants (25/465/587) depuis
septembre 2025 → le SMTP LWS y est injoignable (ETIMEDOUT). Le service
mailer supporte donc deux fournisseurs, choisis par variable d'env :

- `MAIL_PROVIDER=smtp` (défaut) : Nodemailer + SMTP LWS — dev local
- `MAIL_PROVIDER=brevo` : API HTTP Brevo (HTTPS/443, jamais bloqué) — Render

Variables à définir sur Render (Dashboard → service → Environment) :

```
MAIL_PROVIDER=brevo
BREVO_API_KEY=xkeysib-...
LOGO_URL=https://www.veilonne.com/logo-email.png
```

En mode brevo, le logo des emails est chargé depuis LOGO_URL (l'API HTTP
ne transporte pas d'images inline cid:) — le fichier est dans
`front/public/logo-email.png`, servi par le site après déploiement.

## Déploiement

L'hébergement mutualisé LWS ne fait pas tourner Node.js : déployer ce
dossier sur un VPS LWS ou un service Node (Railway, Render…), pointer
`api.veilonne.com` dessus, et définir `VITE_API_URL=https://api.veilonne.com`
dans `front/.env.production` (déjà créé). En production, mettre
`NODE_ENV=production` dans le `.env` du serveur.
