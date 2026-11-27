# Rawaq — menu digital

Menu en ligne de **Rawaq** (Boulevard des Lions, Oran) avec un espace propriétaire protégé par mot de passe pour modifier les produits et les prix.

- `public/` — le site (menu `/` et espace propriétaire `/admin`)
- `api/` — fonctions serverless Vercel (`/api/menu` public, `/api/admin/*` protégé)
- `lib/` — accès Supabase et authentification (côté serveur uniquement)
- `supabase/` — schéma SQL et données initiales

## Variables d'environnement

Aucune clé ni mot de passe dans le code. À définir sur Vercel (Project → Settings → Environment Variables) :

| Variable | Rôle |
| --- | --- |
| `SUPABASE_URL` | URL du projet Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé serveur Supabase (jamais envoyée au navigateur) |
| `ADMIN_PASSWORD` | Mot de passe de `/admin`. Le changer déconnecte toutes les sessions. |

## Base de données

Dans Supabase → SQL Editor, exécuter `supabase/schema.sql` puis `supabase/seed.sql`.
`seed.sql` est généré depuis `supabase/seed-data.mjs` avec `npm run seed:sql`.

## Développement local

```bash
cp .env.example .env.local   # mettre au moins ADMIN_PASSWORD
npm run dev                  # http://localhost:3000
```

Sans `SUPABASE_URL`, le serveur local utilise une base en mémoire (remise à zéro à chaque redémarrage).
