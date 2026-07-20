# Veilonne — Backend API (devis)

API Node/Express qui reçoit les demandes de devis du site et les envoie par
email via Resend, avec des templates HTML React Email.

## Architecture (en couches)

```
src/
├── server.js              # Point d'entrée : démarre le serveur HTTP
├── app.js                 # Assemblage Express : middlewares + routes
├── config/env.js          # Chargement + validation des variables .env (zod)
├── routes/quote.routes.js # POST /api/quote (+ rate limiting 5 req/15min/IP)
├── controllers/           # Orchestration requête → validation → service
├── validators/            # Schémas zod (validation côté serveur)
├── services/mailer.service.js # Envoi des emails via l'API Resend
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

Le serveur écoute sur http://localhost:3001. Au démarrage, l'accès à l'API
Resend et le statut du domaine sont vérifiés (un ⚠️ s'affiche si la clé est
invalide ou le domaine pas encore vérifié).

## Scripts utiles

```bash
npm run email:preview   # génère les templates en HTML dans back/previews/
                         # (à ouvrir dans un navigateur, aucun email envoyé)
npm run email:test      # envoie un vrai devis de test (sales@veilonne.com
                         # + apeckouet@gmail.com)
npm run email:diagnose  # vérifie la clé API et le statut du domaine Resend
```

## Configuration (.env)

Copier `.env.example` vers `.env` et renseigner `RESEND_API_KEY` (générée sur
[resend.com/api-keys](https://resend.com/api-keys)).

**Ne jamais committer `.env`** (déjà dans .gitignore) : il contient la clé
API Resend.

## Sécurité en place

- **helmet** : headers HTTP de sécurité
- **CORS** restreint aux origines du site (variable `CORS_ORIGINS`)
- **Rate limiting** : 5 demandes / 15 min / IP sur /api/quote
- **Validation zod** côté serveur (le front est contournable)
- **Honeypot** : champ caché `website` ; s'il est rempli (bot), l'API
  répond "succès" sans rien envoyer
- **Body limité à 50 kb**

## Resend : même config en local et en production

Resend envoie via une API HTTP (HTTPS/443), jamais bloquée par un hébergeur
— contrairement au SMTP, dont les ports sortants sont filtrés sur certaines
plateformes (Render gratuit, par exemple). Une seule variable à définir,
partout :

```
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Sur Render (Dashboard → service → Environment), définir aussi :

```
NODE_ENV=production
CORS_ORIGINS=https://veilonne.com,https://www.veilonne.com
MAIL_FROM_NAME=Veilonne Group
MAIL_FROM=sales@veilonne.com
MAIL_TO=sales@veilonne.com
LOGO_URL=https://www.veilonne.com/logo-email.png
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Le logo des emails est chargé depuis `LOGO_URL` (l'API HTTP Resend ne
transporte pas d'images inline `cid:`) — le fichier est dans
`front/public/logo-email.png`, servi par le site après déploiement.

### Domaine vérifié obligatoire

`MAIL_FROM` (sales@veilonne.com) doit appartenir à un domaine **vérifié**
dans Resend (Dashboard → Domains), sinon l'envoi échoue pour tout
destinataire autre que l'adresse du compte Resend. Vérification = ajouter
des enregistrements DNS (SPF, DKIM, et un MX dédié au tracking) chez
l'hébergeur DNS du domaine (panel LWS pour veilonne.com).
Voir le tutoriel
détaillé fourni séparément pour la procédure complète, réutilisable sur
n'importe quel autre projet.

## Déploiement

L'hébergement mutualisé LWS ne fait pas tourner Node.js : déployer ce
dossier sur un VPS LWS ou un service Node (Railway, Render…), pointer
`https://veilonne-back-isak.onrender.com` dessus, et définir
`VITE_API_URL=https://veilonne-back-isak.onrender.com` dans
`front/.env.production` (déjà créé). En production, mettre
`NODE_ENV=production` dans le `.env` / les variables d'environnement du
serveur.
