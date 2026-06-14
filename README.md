# SecPatchOps (Patch Serenity)

## Présentation
**SecPatchOps** est une application web (frontend + backend) pour gérer un cycle de vie de correctifs sécurité :
- inventaire des machines,
- suivi des patches (catalogue, statut, sévérité…)
- exécution (scan / patch) et journalisation,
- approbations (workflow de validation/refus/programmation),
- blacklists (patches bloqués),
- rapports & conformité,
- synchronisation AD (connexion Active Directory / métriques),
- notifications et paramètres de configuration.

Le **backend** expose une API REST sécurisée par **JWT** et alimentée par **MongoDB Atlas**.
Le **frontend** (React + TanStack) consomme l’API et gère l’authentification côté navigateur.

---

## Prérequis
- **Node.js** (version compatible avec les dépendances du projet)
- **MongoDB Atlas** (ou MongoDB accessible) + autorisation IP
- Un éditeur (VSCode) / navigateur moderne

---

## Dépendances & architecture
### Backend
- Tech: **Node.js + Express + Mongoose**
- API: accessible sous `http://localhost:5000/api`
- Auth: **JWT** dans le header `Authorization: Bearer <token>`
- CORS: autorise l’origine `CLIENT_URL`

### Frontend
- Tech: **React + TypeScript + TanStack Router/Start + React Query**
- Auth: token stocké dans `localStorage`
- API URL: `VITE_API_URL` (sinon `http://localhost:5000/api`)

---

## Configuration environnement
### Backend (`backend/.env`)
Le backend charge `backend/.env` et exige au minimum :
- `MONGODB_URI` : URL MongoDB Atlas **sans placeholders**
- `JWT_SECRET` : secret pour signer les tokens

Variables recommandées (par défaut si absentes) :
- `PORT` (par défaut **5000**)
- `JWT_EXPIRES_IN` (par défaut **7d**)
- `CLIENT_URL` (par défaut **http://localhost:8080**)
- `RATE_LIMIT_WINDOW_MS` (par défaut **15min**)
- `RATE_LIMIT_MAX` (par défaut **300**)

> Exemple (à adapter) :
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/secpatchops?retryWrites=true&w=majority&appName=SecPatchOps
JWT_SECRET=change-me-super-secret
CLIENT_URL=http://localhost:8080
PORT=5000
```

### Frontend
- Le frontend lit `import.meta.env.VITE_API_URL`.

> Exemple (dans un fichier `.env` côté frontend si utilisé) :
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation
### 1) Backend
```bash
cd backend
npm install
```

Créer/compléter `backend/.env` (voir section précédente).

### 2) Frontend
```bash
cd frontend
npm install
```

---

## Exécution (mode développement)
### Backend
```bash
cd backend
npm run dev
```
- API : `http://localhost:5000/api`
- Healthcheck : `GET http://localhost:5000/health`

### Seed (données de démonstration)
```bash
cd backend
npm run seed
```
Crée un jeu de données (et supprime/relance les collections) puis affiche :
- `admin / Admin12345!`

### Frontend
```bash
cd frontend
npm run dev
```
- Interface web (souvent) : `http://localhost:8080`

---

## Comptes de test (seed)
Le seed crée notamment :
- **admin** / `Admin12345!` — rôle **Administrateur**
- **operateur1** / `Operateur123!` — rôle **Operateur**
- **auditeur1** / `Auditeur123!` — rôle **Auditeur**

---

## Fonctionnement global (vue d’ensemble)
1. **Connexion**
   - `POST /api/auth/login`
   - Réponse: token JWT + utilisateur
   - Le frontend stocke le token (localStorage) et l’envoie à l’API.

2. **Dashboard**
   - `GET /api/dashboard`
   - Affiche KPIs (machines, score global, approbations en attente…) et séries (par OS, sévérité, statuts…).

3. **Gestion Machines**
   - CRUD machines via `GET/POST /api/machines`, `GET/PATCH/DELETE /api/machines/:id`

4. **Gestion Patches**
   - Catalogues via `GET/POST /api/patches`, `GET/PATCH/DELETE /api/patches/:id`
   - Statistiques : `GET /api/patches/stats`

5. **Exécutions**
   - CRUD exécutions via `GET/POST /api/executions`, `GET/PATCH/DELETE /api/executions/:id`
   - Lancement scan/patch : `POST /api/executions/scan` (selon implémentation côté backend)

6. **Approbations (workflow)**
   - CRUD via `GET/POST /api/approvals`, `GET/PATCH/DELETE /api/approvals/:id`
   - Décision : `PATCH /api/approvals/:id/decision`
   - Liste machines liées : `GET /api/approvals/:id/machines`
   - Une décision crée une **notification** et un **audit log**.

7. **Blacklists**
   - CRUD via `GET/POST /api/blacklists`, `GET/PATCH/DELETE /api/blacklists/:id`

8. **Rapports**
   - `GET /api/reports/compliance`
   - `GET /api/reports/patches`
   - `GET /api/reports/executions`
   - `GET /api/reports/audit`

9. **AD / Conformité & paramètres**
   - `GET/PATCH /api/ad` + `POST /api/ad/sync`
   - `GET/POST/PATCH/DELETE /api/settings`

---

## API REST — Endpoints principaux
> Base URL: `http://localhost:5000/api`

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

### Dashboard & KPIs
- `GET /dashboard`

### Machines
- `GET /machines` (liste, avec support de pagination/tri/filtrage côté backend)
- `POST /machines`
- `GET /machines/:id`
- `PATCH /machines/:id`
- `DELETE /machines/:id`

### Patches
- `GET /patches`
- `POST /patches`
- `GET /patches/:id`
- `PATCH /patches/:id`
- `DELETE /patches/:id`
- `GET /patches/stats` (par sévérité et par statut)

### Exécutions
- `GET /executions`
- `POST /executions`
- `GET /executions/:id`
- `PATCH /executions/:id`
- `DELETE /executions/:id`
- `POST /executions/scan` (lance un scan/scan patch selon paramètres)

### Approbations
- `GET /approvals`
- `POST /approvals`
- `GET /approvals/:id`
- `PATCH /approvals/:id`
- `DELETE /approvals/:id`
- `PATCH /approvals/:id/decision` : change le statut et déclenche notification + audit
- `GET /approvals/:id/machines` : machines impactées/associées

### Blacklists
- `GET /blacklists`
- `POST /blacklists`
- `GET /blacklists/:id`
- `PATCH /blacklists/:id`
- `DELETE /blacklists/:id`

### Utilisateurs & audit
- `GET /users`
- `POST /users`
- `GET /users/:id`
- `PATCH /users/:id`
- `DELETE /users/:id`
- `GET /audit-logs`

### Notifications & settings
- `GET /notifications`
- `POST /notifications`
- `PATCH /notifications/:id`
- `DELETE /notifications/:id`
- `GET /settings`
- `POST /settings`
- `PATCH /settings/:id`
- `DELETE /settings/:id`

### AD / Synchronisation
- `GET /ad`
- `PATCH /ad`
- `POST /ad/sync`

### Rapports
- `GET /reports/compliance`
- `GET /reports/patches`
- `GET /reports/executions`
- `GET /reports/audit`

---

## Modèles de données (vue d’ensemble)
Les collections Mongoose principales :
- **User** : login, email, role, password (hash), active
- **Machine** : inventaire machines (OS, IP, groupe AD, compliance status & score…)
- **Patch** : patchId, titre, produit, OS family, sévérité, statut, dates, flags (ex: reboot)
- **Execution** : exécution de playbook (type, cible, status, durée, log)
- **Approval** : demande/validation patch (statut: En attente/Approuve/Rejete/…)
- **Blacklist** : patches bloqués (raison, addedBy, impactedMachines…)
- **AuditLog** : piste d’audit (user/action/object/detail/ip/createdAt)
- **Notification** : messages par niveau + cible/role
- **Setting** : clés de configuration
- **AdConnection** : état et métriques de synchronisation AD (DC, protocole, counts…)

---

## FAQ / Dépannage
### MongoDB Atlas “unreachable”
Le backend affiche une erreur spécifique quand `MongooseServerSelectionError` survient.

À vérifier :
1. **Network Access** dans MongoDB Atlas : autoriser votre IP (ou temporairement `0.0.0.0/0` pour dev)
2. **Database Access** : que l’utilisateur possède les droits sur la DB `secpatchops`
3. `MONGODB_URI` correct et complet (sans `<username>`, `<password>`, `<cluster>`)

### CORS / Frontend impossible à joindre l’API
- Vérifier que `CLIENT_URL` dans `backend/.env` correspond à l’URL réelle du frontend (souvent `http://localhost:8080`).

### Token non envoyé
- Le frontend utilise `frontend/src/lib/auth/token.ts` pour lire/écrire le token.
- Assurez-vous de vous **connecter via la page login** avant d’utiliser l’interface.

---

## Notes
- Le seed (`npm run seed`) drop les collections avant de réinsérer les données : **attention** en environnement partagé.

---

## Répertoires principaux
- `backend/` : API Express, routes, modèles Mongoose, seed
- `frontend/` : application React (routes, composants, hooks, lib API auth)

