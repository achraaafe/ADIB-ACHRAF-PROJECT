# Guide du Projet EDUNET Enterprise

## 📋 Table des Matières

1. [Présentation du Projet](#présentation-du-projet)
2. [Architecture du Système](#architecture-du-système)
3. [Prérequis et Dépendances](#prérequis-et-dépendances)
4. [Installation](#installation)
5. [Configuration](#configuration)
6. [Démarrage du Projet](#démarrage-du-projet)
7. [Fonctionnalités Principales](#fonctionnalités-principales)
8. [Utilisation](#utilisation)
9. [Structure du Code](#structure-du-code)
10. [Développement](#développement)

---

## 🎯 Présentation du Projet

**EDUNET Enterprise** est un système de contrôle d'accès réseau de niveau entreprise conçu pour les établissements éducatifs. Il permet aux administrateurs de gérer l'accès Internet des utilisateurs (étudiants, enseignants) à travers un système de demandes d'accès, de politiques de filtrage et de sessions en temps réel.

### Objectifs Principaux

- **Contrôle d'Accès**: Gérer les demandes d'accès aux sites web
- **Politiques de Filtrage**: Créer et appliquer des règles d'accès (whitelist/blacklist)
- **Gestion des Utilisateurs**: Administration des comptes utilisateurs avec rôles
- **Gestion des Classes**: Organisation des utilisateurs par classes et inscriptions
- **Notifications en Temps Réel**: Communication instantanée via WebSocket
- **Surveillance**: Monitoring des sessions actives et des activités

---

## 🏗️ Architecture du Système

### Architecture Globale

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│   Frontend      │         │   Backend       │         │   Base de       │
│   (React)       │◄────────►│   (Express)     │◄────────►│   Données       │
│   Port: 5173    │  HTTP   │   Port: 5000    │  SQL    │   PostgreSQL    │
└─────────────────┘         └─────────────────┘         └─────────────────┘
       │                           │
       │                           │
       │                    ┌──────┴──────┐
       │                    │   Redis     │
       │                    │   (Cache)   │
       │                    └─────────────┘
       │
       │ WebSocket
       │
       └──────────────────────────────┐
                                      │
                              ┌───────┴────────┐
                              │  Socket.IO     │
                              │  (Temps Réel)  │
                              └────────────────┘
```

### Technologies Utilisées

**Frontend:**
- React 18 avec Vite
- TailwindCSS pour le styling
- Framer Motion pour les animations
- Socket.IO Client pour le temps réel
- React Query pour la gestion des données
- Lucide React pour les icônes
- Glassmorphism UI design

**Backend:**
- Node.js avec Express
- TypeScript
- Socket.IO Server
- JWT pour l'authentification
- PostgreSQL (optionnel en dev)
- Redis (optionnel en dev)
- Prometheus pour les métriques

---

## 📦 Prérequis et Dépendances

### Logiciels Requis

- **Node.js**: Version 18.x ou supérieure
- **npm**: Version 9.x ou supérieure
- **PostgreSQL**: Version 14+ (optionnel en développement)
- **Redis**: Version 7+ (optionnel en développement)

### Dépendances NPM

**Backend (`server/package.json`):**
```json
{
  "dependencies": {
    "express": "^4.18.x",
    "socket.io": "^4.7.x",
    "jsonwebtoken": "^9.0.x",
    "cors": "^2.8.x",
    "helmet": "^7.1.x",
    "compression": "^1.7.x",
    "morgan": "^1.10.x",
    "dotenv": "^16.3.x",
    "express-rate-limit": "^7.1.x",
    "prom-client": "^15.1.x"
  },
  "devDependencies": {
    "typescript": "^5.3.x",
    "tsx": "^4.7.x"
  }
}
```

**Frontend (`client/package.json`):**
```json
{
  "dependencies": {
    "react": "^18.2.x",
    "react-dom": "^18.2.x",
    "react-router-dom": "^6.20.x",
    "axios": "^1.6.x",
    "socket.io-client": "^4.7.x",
    "@tanstack/react-query": "^5.17.x",
    "framer-motion": "^10.18.x",
    "lucide-react": "^0.303.x",
    "tailwindcss": "^3.4.x"
  },
  "devDependencies": {
    "vite": "^5.0.x",
    "@vitejs/plugin-react": "^4.2.x"
  }
}
```

---

## 🔧 Installation

### Étape 1: Cloner le Projet

```bash
git clone <repository-url>
cd ADIB
```

### Étape 2: Installer les Dépendances Backend

```bash
cd server
npm install
```

### Étape 3: Installer les Dépendances Frontend

```bash
cd ../client
npm install
```

---

## ⚙️ Configuration

### Fichier `.env`

Créez un fichier `.env` à la racine du projet avec la configuration suivante:

```env
# Mode de développement
NODE_ENV=development

# Configuration du Backend
PORT=5000
CORS_ORIGIN=http://localhost:5173

# Configuration JWT
JWT_SECRET=edunet_enterprise_jwt_secret_key_32_chars_minimum
JWT_EXPIRES_IN=24h

# Configuration PostgreSQL (optionnel en dev)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=edunet
DB_USER=postgres
DB_PASSWORD=postgres

# Configuration Redis (optionnel en dev)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Configuration Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
API_RATE_LIMIT_WINDOW_MS=60000
API_RATE_LIMIT_MAX_REQUESTS=30

# Configuration WebSocket
SOCKET_URL=http://localhost:5000
```

---

## 🚀 Démarrage du Projet

### Mode Développement (Recommandé)

Le mode développement utilise des données en mémoire et ne nécessite pas PostgreSQL ou Redis.

#### Démarrer le Backend

```bash
cd server
npm run dev
```

Le backend démarrera sur `http://localhost:5000`

#### Démarrer le Frontend

```bash
cd client
npm run dev
```

Le frontend démarrera sur `http://localhost:5173`

### Mode Production

Le mode production nécessite PostgreSQL et Redis configurés.

#### Démarrer PostgreSQL

```bash
# Sur Windows avec Docker
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:14

# Ou avec PostgreSQL installé localement
pg_ctl start -D "C:\Program Files\PostgreSQL\14\data"
```

#### Démarrer Redis

```bash
# Sur Windows avec Docker
docker run -d -p 6379:6379 redis:7

# Ou avec Redis installé localement
redis-server
```

#### Démarrer l'Application

```bash
# Backend
cd server
NODE_ENV=production npm run dev

# Frontend
cd client
npm run build
npm run preview
```

---

## ✨ Fonctionnalités Principales

### 1. Authentification

**Comptes par défaut (mode développement):**
- **Admin**: `admin` / `admin123`
- **Teacher**: `teacher` / `teacher123`
- **Student**: `student` / `student123`

**Fonctionnalités:**
- Connexion avec JWT
- Inscription de nouveaux utilisateurs
- Vérification de token
- Déconnexion

### 2. Gestion des Demandes d'Accès

**Pour les utilisateurs:**
- Créer une demande d'accès à un site web
- Spécifier la raison et la durée
- Voir l'historique de ses demandes
- Voir ses sessions actives

**Pour les administrateurs:**
- Voir toutes les demandes en attente
- Approuver ou rejeter les demandes
- Voir toutes les sessions actives
- Terminer ou étendre les sessions

### 3. Politiques de Filtrage

**Types de politiques:**
- **Whitelist**: Seuls les sites autorisés sont accessibles
- **Blacklist**: Tous les sites sauf ceux bloqués sont accessibles

**Fonctionnalités:**
- Créer des politiques personnalisées
- Utiliser des templates prédéfinis
- Dupliquer des politiques
- Assigner des politiques aux classes

### 4. Gestion des Utilisateurs

**Rôles:**
- **ADMIN**: Accès complet à toutes les fonctionnalités
- **TEACHER**: Gestion des classes et des demandes
- **USER**: Création de demandes d'accès uniquement

**Actions:**
- Créer, modifier, supprimer des utilisateurs
- Assigner des rôles
- Gérer les inscriptions aux classes

### 5. Gestion des Classes

**Fonctionnalités:**
- Créer des classes avec grade et salle
- Inscrire des utilisateurs aux classes
- Assigner des politiques aux classes
- Gérer les horaires

### 6. Notifications en Temps Réel

**Événements:**
- `request-created`: Nouvelle demande créée
- `request-approved`: Demande approuvée
- `request-rejected`: Demande rejetée
- `notification`: Notification générique

**Types de notifications:**
- `info`: Information générale
- `success`: Opération réussie
- `error`: Erreur ou rejet
- `warning`: Avertissement

---

## 📖 Utilisation

### Connexion

1. Ouvrez `http://localhost:5173` dans votre navigateur
2. Entrez vos identifiants (ex: `admin` / `admin123`)
3. Cliquez sur "Sign In"

### Créer une Demande (Utilisateur)

1. Connectez-vous en tant qu'utilisateur
2. Allez dans l'onglet "Requests"
3. Remplissez le formulaire:
   - URL du site web
   - Raison de la demande
   - Durée (en minutes)
4. Cliquez sur "Submit Request"

### Approuver une Demande (Admin)

1. Connectez-vous en tant qu'admin
2. Allez dans l'onglet "Requests"
3. Trouvez la demande en attente
4. Cliquez sur "Approve" ou "Reject"
5. Si approuvée, spécifiez la durée de la session

### Créer une Politique (Admin)

1. Connectez-vous en tant qu'admin
2. Allez dans l'onglet "Policies"
3. Cliquez sur "Create Policy"
4. Remplissez le formulaire:
   - Nom de la politique
   - Mode (whitelist/blacklist)
   - Liste des sites (une par ligne)
   - Catégories
5. Cliquez sur "Create"

### Gérer les Classes (Admin)

1. Connectez-vous en tant qu'admin
2. Allez dans l'onglet "Classes"
3. Cliquez sur "Create Class"
4. Remplissez le formulaire:
   - Nom de la classe
   - Grade
   - Salle
5. Cliquez sur "Create"
6. Pour inscrire des utilisateurs, cliquez sur "Enroll"

---

## 📁 Structure du Code

```
ADIB/
├── server/                      # Backend Express
│   ├── src/
│   │   ├── routes/             # Routes API
│   │   │   ├── auth.ts        # Authentification
│   │   │   ├── requests.ts    # Demandes d'accès
│   │   │   ├── users.ts       # Gestion utilisateurs
│   │   │   ├── policies.ts    # Politiques
│   │   │   ├── classes.ts     # Classes
│   │   │   └── ...
│   │   ├── middleware/        # Middleware
│   │   │   ├── rateLimiter.ts # Rate limiting
│   │   │   ├── metrics.ts     # Prometheus metrics
│   │   │   └── ...
│   │   ├── websocket/         # WebSocket
│   │   │   └── socket.ts      # Socket.IO server
│   │   ├── database/          # Database
│   │   │   └── connection.ts  # PostgreSQL connection
│   │   ├── cache/             # Cache
│   │   │   └── redis.ts       # Redis connection
│   │   └── index.ts           # Point d'entrée
│   ├── package.json
│   └── tsconfig.json
│
├── client/                     # Frontend React
│   ├── src/
│   │   ├── components/        # Composants React
│   │   │   ├── GlassButton.jsx
│   │   │   ├── GlassCard.jsx
│   │   │   ├── GlassInput.jsx
│   │   │   └── ...
│   │   ├── pages/             # Pages
│   │   │   ├── Login.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── UserDashboard.jsx
│   │   │   └── ...
│   │   ├── hooks/             # Custom hooks
│   │   │   ├── useRequests.js
│   │   │   ├── useUsers.js
│   │   │   └── ...
│   │   ├── services/          # Services API
│   │   │   ├── auth.service.js
│   │   │   ├── requests.service.js
│   │   │   ├── websocket.service.js
│   │   │   └── ...
│   │   ├── store/             # State management
│   │   │   ├── auth.store.js
│   │   │   ├── ui.store.js
│   │   │   └── ...
│   │   ├── styles/            # Styles
│   │   │   ├── glassmorphism.css
│   │   │   └── responsive.css
│   │   ├── App.jsx            # Composant principal
│   │   └── main.jsx           # Point d'entrée
│   ├── package.json
│   └── vite.config.js
│
├── .env                        # Variables d'environnement
├── .env.example               # Exemple de configuration
├── docker-compose.yml          # Docker Compose (optionnel)
└── README.md                  # Documentation
```

---

## 🛠️ Développement

### Ajouter une Nouvelle Route API

1. Créez un fichier dans `server/src/routes/`
2. Exportez un Express Router
3. Importez et utilisez-le dans `server/src/index.ts`

**Exemple:**
```typescript
// server/src/routes/example.ts
import { Router } from 'express';
const router = Router();

router.get('/', (req, res) => {
  res.json({ message: 'Hello World' });
});

export default router;
```

```typescript
// server/src/index.ts
import exampleRoutes from './routes/example';
app.use('/api/example', exampleRoutes);
```

### Ajouter un Nouveau Composant Frontend

1. Créez un fichier dans `client/src/components/`
2. Importez-le dans la page où vous voulez l'utiliser

**Exemple:**
```jsx
// client/src/components/MyComponent.jsx
import React from 'react';

const MyComponent = () => {
  return <div>Mon Composant</div>;
};

export default MyComponent;
```

### Ajouter un Hook Custom

1. Créez un fichier dans `client/src/hooks/`
2. Utilisez React Query pour les appels API

**Exemple:**
```javascript
// client/src/hooks/useExample.js
import { useQuery } from '@tanstack/react-query';
import { exampleService } from '../services/example.service';

export const useExample = () => {
  return useQuery({
    queryKey: ['example'],
    queryFn: () => exampleService.getData(),
  });
};
```

### Mode Développement vs Production

**Mode Développement:**
- Données stockées en mémoire
- PostgreSQL et Redis non requis
- Rate limiting désactivé
- Logs détaillés

**Mode Production:**
- Données persistées dans PostgreSQL
- Redis pour le cache et sessions
- Rate limiting activé
- Logs optimisés
- Métriques Prometheus activées

---

## 🔍 Dépannage

### Problème: Backend ne démarre pas

**Solution:**
- Vérifiez que le port 5000 n'est pas utilisé
- Vérifiez les variables d'environnement dans `.env`
- Assurez-vous que Node.js est installé

```bash
# Tuer le processus sur le port 5000 (Windows)
taskkill /F /IM node.exe

# Redémarrer le backend
cd server
npm run dev
```

### Problème: Frontend ne se connecte pas au backend

**Solution:**
- Vérifiez que le backend est démarré
- Vérifiez l'URL du backend dans `client/vite.config.js`
- Vérifiez CORS configuration

### Problème: Notifications en temps réel ne fonctionnent pas

**Solution:**
- Vérifiez que WebSocket est connecté (console browser)
- Vérifiez que le backend émet les événements corrects
- Vérifiez que le frontend écoute les bons événements

### Problème: Erreur 429 Too Many Requests

**Solution:**
- En mode développement, le rate limiting est désactivé
- Vérifiez que `NODE_ENV=development` dans `.env`
- Redémarrez le backend après modification

---

## 📚 Ressources Additionnelles

- **Documentation React**: https://react.dev
- **Documentation Express**: https://expressjs.com
- **Documentation Socket.IO**: https://socket.io
- **Documentation TailwindCSS**: https://tailwindcss.com
- **Documentation Framer Motion**: https://www.framer.com/motion/

---

## 🤝 Contribution

Pour contribuer au projet:

1. Fork le projet
2. Créez une branche pour votre fonctionnalité
3. Commit vos changements
4. Push vers la branche
5. Ouvrez une Pull Request

---

## 📄 Licence

Ce projet est sous licence MIT.

---

## 📞 Support

Pour toute question ou problème, contactez l'équipe de développement ou ouvrez une issue sur le repository.

---

**Dernière mise à jour**: Mai 2026
**Version**: 2.0.0
