# Guide de Déploiement Production EDUNET Enterprise
## Manuel Complet d'Installation et d'Intégration Réseau

---

## 📋 Table des Matières

1. [Phase 1 — Installation du Serveur Ubuntu](#phase-1--installation-du-serveur-ubuntu)
2. [Phase 2 — Installation des Dépendances](#phase-2--installation-des-dépendances)
3. [Phase 3 — Déploiement d'EDUNET](#phase-3--déploiement-dedunet)
4. [Phase 4 — Configuration de la Base de Données](#phase-4--configuration-de-la-base-de-données)
5. [Phase 5 — Proxy Inverse Nginx](#phase-5--proxy-inverse-nginx)
6. [Phase 6 — Installation et Configuration pfSense](#phase-6--installation-et-configuration-pfsense)
7. [Phase 7 — Installation et Configuration Squid](#phase-7--installation-et-configuration-squid)
8. [Phase 8 — Flux Réseau Complet](#phase-8--flux-réseau-complet)
9. [Phase 9 — Durcissement de la Sécurité](#phase-9--durcissement-de-la-sécurité)
10. [Phase 10 — Dépannage](#phase-10--dépannage)
11. [Phase 11 — Résultat Final](#phase-11--résultat-final)

---

## 🎯 Objectif Final

À la fin de ce guide, vous aurez:

✅ Serveur Ubuntu entièrement installé et configuré
✅ EDUNET déployé et fonctionnel
✅ Conteneurs Docker opérationnels
✅ PostgreSQL et Redis configurés
✅ Proxy inverse Nginx actif
✅ pfSense redirigeant les utilisateurs bloqués
✅ Squid filtrant les sites web
✅ Utilisateurs redirigés vers EDUNET
✅ Système complet fonctionnel en réseau réel

---

## Phase 1 — Installation du Serveur Ubuntu

### 1.1 Prérequis Matériels

**Configuration minimale recommandée:**
- CPU: 4 cœurs (Intel/AMD 64-bit)
- RAM: 8 Go minimum (16 Go recommandé)
- Stockage: 100 Go SSD
- Réseau: 2 interfaces réseau (LAN + WAN)
- OS: Ubuntu Server 22.04 LTS ou 24.04 LTS

### 1.2 Téléchargement d'Ubuntu Server

```bash
# Télécharger Ubuntu Server 22.04 LTS
# Visitez: https://ubuntu.com/download/server
# Choisissez la version LTS (Long Term Support)
```

### 1.3 Création du Support d'Installation

**Sur Windows:**
```bash
# Télécharger Rufus: https://rufus.ie/
# Insérer une clé USB (minimum 8 Go)
# Ouvrir Rufus et sélectionner:
# - Périphérique: Votre clé USB
# - Sélection: Ubuntu Server ISO
# - Schéma de partition: GPT
# - Système cible: UEFI (non CSM)
# - Cliquer sur "Démarrer"
```

**Sur Linux:**
```bash
# Installer dd
sudo apt update
sudo apt install ddrescue

# Identifier la clé USB
lsblk

# Créer le support d'installation
sudo dd if=ubuntu-22.04-live-server-amd64.iso of=/dev/sdX bs=4M status=progress conv=fsync
# Remplacez /dev/sdX par votre clé USB
```

### 1.4 Installation d'Ubuntu Server

**Étape 1: Démarrage sur le support d'installation**
1. Insérez la clé USB
2. Démarrez le serveur
3. Appuyez sur F2, F10, F12 ou Del pour entrer dans le BIOS/UEFI
4. Sélectionnez la clé USB comme périphérique de démarrage
5. Sélectionnez "Install Ubuntu Server"

**Étape 2: Configuration de base**
```
Language: English ou Français
Keyboard layout: US ou French
Installer type: Standard installation
Network configuration:
  - Interface eth0: Configure interface manually
  - IPv4 address: 192.168.1.10/24
  - Gateway: 192.168.1.1
  - DNS servers: 8.8.8.8, 8.8.4.4
Proxy address: (laisser vide)
Mirror archive: (sélectionner le plus proche)
```

**Étape 3: Configuration du stockage**
```
Storage configuration:
  - Use an entire disk
  - Sélectionnez le disque principal
  - Filesystem: ext4
  - Mount point: /
  - LVM: No (pour simplifier)
```

**Étape 4: Configuration du profil**
```
Your name: EDUNET Admin
Server name: edunet-server
Username: admin
Password: (mot de passe fort minimum 12 caractères)
```

**Étape 5: Configuration SSH**
```
Install OpenSSH server: Yes
Import SSH identity: No
```

**Étape 6: Installation finale**
```
Featured Server Snaps: (ne rien sélectionner pour le moment)
Installation complete: Reboot now
```

### 1.5 Configuration Post-Installation

**Connectez-vous au serveur:**
```bash
ssh admin@192.168.1.10
# Mot de passe: celui configuré lors de l'installation
```

**Mettre à jour le système:**
```bash
sudo apt update && sudo apt upgrade -y
sudo apt autoremove -y
```

**Configurer le fuseau horaire:**
```bash
sudo timedatectl set-timezone Europe/Paris
sudo timedatectl
```

**Configurer le hostname:**
```bash
sudo hostnamectl set-hostname edunet-server
echo "192.168.1.10 edunet-server" | sudo tee -a /etc/hosts
```

### 1.6 Configuration IP Statique

**Éditer le fichier de configuration réseau:**
```bash
sudo nano /etc/netplan/00-installer-config.yaml
```

**Contenu du fichier:**
```yaml
network:
  ethernets:
    eth0:
      addresses:
        - 192.168.1.10/24
      routes:
        - to: default
          via: 192.168.1.1
      nameservers:
        addresses:
          - 8.8.8.8
          - 8.8.4.4
  version: 2
```

**Appliquer la configuration:**
```bash
sudo netplan apply
```

**Vérifier la configuration:**
```bash
ip addr show
ping -c 4 8.8.8.8
```

### 1.7 Configuration du Pare-feu (UFW)

**Activer UFW:**
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 5000/tcp
sudo ufw allow 5173/tcp
sudo ufw enable
sudo ufw status
```

**Règles avancées pour pfSense:**
```bash
# Autoriser pfSense à communiquer avec EDUNET
sudo ufw allow from 192.168.1.0/24 to any port 5000
sudo ufw allow from 192.168.1.0/24 to any port 5173
sudo ufw allow from 192.168.1.0/24 to any port 3128  # Squid
```

### 1.8 Configuration SSH Sécurisée

**Éditer la configuration SSH:**
```bash
sudo nano /etc/ssh/sshd_config
```

**Modifications recommandées:**
```bash
# Port: 22 (ou changer pour un port personnalisé)
# PermitRootLogin no
# PasswordAuthentication yes (pour le début)
# PubkeyAuthentication yes
# X11Forwarding no
```

**Redémarrer SSH:**
```bash
sudo systemctl restart sshd
sudo systemctl enable sshd
```

---

## Phase 2 — Installation des Dépendances

### 2.1 Installation de Node.js et npm

**Méthode recommandée avec NodeSource:**
```bash
# Télécharger et exécuter le script d'installation
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Installer Node.js
sudo apt install -y nodejs

# Vérifier les versions
node --version  # Doit afficher v20.x.x
npm --version   # Doit afficher 10.x.x
```

**Alternative avec NVM (Node Version Manager):**
```bash
# Installer NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Recharger le shell
source ~/.bashrc

# Installer Node.js 20
nvm install 20
nvm use 20
nvm alias default 20
```

### 2.2 Installation de Docker

**Ajouter la clé GPG officielle de Docker:**
```bash
sudo apt update
sudo apt install -y ca-certificates curl gnupg lsb-release

# Créer le répertoire pour les clés GPG
sudo install -m 0755 -d /etc/apt/keyrings

# Télécharger et ajouter la clé GPG
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Configurer le dépôt
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
```

**Installer Docker:**
```bash
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Vérifier l'installation
docker --version
docker compose version
```

**Configurer Docker pour l'utilisateur:**
```bash
# Ajouter l'utilisateur au groupe docker
sudo usermod -aG docker $USER

# Appliquer les changements
newgrp docker

# Tester Docker
docker run hello-world
```

**Activer Docker au démarrage:**
```bash
sudo systemctl enable docker
sudo systemctl start docker
```

### 2.3 Installation de Git

```bash
sudo apt install -y git

# Configurer Git
git config --global user.name "EDUNET Admin"
git config --global user.email "admin@edunet.local"

# Vérifier
git --version
```

### 2.4 Installation de PostgreSQL

**Installer PostgreSQL:**
```bash
sudo apt install -y postgresql postgresql-contrib

# Vérifier la version
psql --version

# Démarrer PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Configuration de PostgreSQL:**
```bash
# Se connecter à PostgreSQL
sudo -u postgres psql

# Dans psql:
-- Créer l'utilisateur edunet
CREATE USER edunet WITH PASSWORD 'votre_mot_de_passe_fort';

-- Créer la base de données
CREATE DATABASE edunet OWNER edunet;

-- Accorder tous les privilèges
GRANT ALL PRIVILEGES ON DATABASE edunet TO edunet;

-- Quitter
\q
```

**Configuration de l'authentification:**
```bash
sudo nano /etc/postgresql/14/main/pg_hba.conf
```

**Ajouter cette ligne:**
```bash
# IPv4 local connections
host    edunet         edunet         127.0.0.1/32            md5
```

**Redémarrer PostgreSQL:**
```bash
sudo systemctl restart postgresql
```

**Tester la connexion:**
```bash
psql -h localhost -U edunet -d edunet
# Mot de passe: celui configuré
```

### 2.5 Installation de Redis

**Installer Redis:**
```bash
sudo apt install -y redis-server

# Vérifier la version
redis-server --version
```

**Configuration de Redis:**
```bash
sudo nano /etc/redis/redis.conf
```

**Modifications recommandées:**
```bash
# Bind à localhost
bind 127.0.0.1

# Définir un mot de passe
requirepass votre_mot_de_passe_redis_fort

# Mode protégé
protected-mode yes

# Maximum de mémoire
maxmemory 256mb
maxmemory-policy allkeys-lru
```

**Redémarrer Redis:**
```bash
sudo systemctl restart redis-server
sudo systemctl enable redis-server
```

**Tester Redis:**
```bash
redis-cli
AUTH votre_mot_de_passe_redis_fort
PING
# Doit répondre PONG
```

### 2.6 Installation de Nginx

```bash
sudo apt install -y nginx

# Vérifier la version
nginx -v

# Démarrer Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

**Tester Nginx:**
```bash
curl http://localhost
# Doit afficher la page par défaut de Nginx
```

### 2.7 Installation de PM2

```bash
sudo npm install -g pm2

# Vérifier
pm2 --version
```

**Configuration PM2 au démarrage:**
```bash
pm2 startup
# Suivez les instructions affichées
pm2 save
```

### 2.8 Installation d'outils supplémentaires

**Outils de monitoring:**
```bash
sudo apt install -y htop iotop nethogs
```

**Outils de sécurité:**
```bash
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

**Outils de réseau:**
```bash
sudo apt install -y net-tools dnsutils curl wget
```

---

## Phase 3 — Déploiement d'EDUNET

### 3.1 Clonage du Projet

**Créer le répertoire du projet:**
```bash
sudo mkdir -p /opt/edunet
sudo chown $USER:$USER /opt/edunet
cd /opt/edunet
```

**Cloner le projet (depuis GitHub):**
```bash
git clone https://github.com/votre-repo/edunet.git .
# OU copier le projet existant
```

**Structure du projet:**
```
/opt/edunet/
├── server/          # Backend Express
├── client/          # Frontend React
├── docker-compose.yml
├── .env.example
└── .env
```

### 3.2 Configuration des Variables d'Environnement

**Créer le fichier .env:**
```bash
cd /opt/edunet
cp .env.example .env
nano .env
```

**Configuration de production:**
```env
# Mode de production
NODE_ENV=production

# Configuration du Backend
PORT=5000
HOST=0.0.0.0
CORS_ORIGIN=https://edunet.votre-domaine.com

# Configuration JWT
JWT_SECRET=votre_jwt_secret_tres_long_et_complexe_minimum_32_caracteres
JWT_EXPIRES_IN=24h

# Configuration PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=edunet
DB_USER=edunet
DB_PASSWORD=votre_mot_de_passe_postgres_fort

# Configuration Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=votre_mot_de_passe_redis_fort

# Configuration Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
API_RATE_LIMIT_WINDOW_MS=60000
API_RATE_LIMIT_MAX_REQUESTS=30

# Configuration Email (optionnel)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre_email@gmail.com
SMTP_PASSWORD=votre_mot_de_passe_app
SMTP_FROM=noreply@edunet.votre-domaine.com

# Configuration OAuth2 (optionnel)
GOOGLE_CLIENT_ID=votre_google_client_id
GOOGLE_CLIENT_SECRET=votre_google_client_secret
GOOGLE_CALLBACK_URL=https://edunet.votre-domaine.com/api/auth/google/callback

MICROSOFT_CLIENT_ID=votre_microsoft_client_id
MICROSOFT_CLIENT_SECRET=votre_microsoft_client_secret
MICROSOFT_CALLBACK_URL=https://edunet.votre-domaine.com/api/auth/microsoft/callback

# Configuration Monitoring
PROMETHEUS_ENABLED=true
PROMETHEUS_PORT=9090
```

### 3.3 Installation des Dépendances Backend

```bash
cd /opt/edunet/server
npm install --production
```

### 3.4 Installation des Dépendances Frontend

```bash
cd /opt/edunet/client
npm install --production
```

### 3.5 Build de Production du Frontend

```bash
cd /opt/edunet/client
npm run build
```

**Le build créera un dossier `dist/` avec les fichiers statiques.**

### 3.6 Configuration Docker Compose

**Éditer docker-compose.yml:**
```bash
cd /opt/edunet
nano docker-compose.yml
```

**Configuration de production:**
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14-alpine
    container_name: edunet-postgres
    environment:
      POSTGRES_DB: edunet
      POSTGRES_USER: edunet
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    restart: unless-stopped
    networks:
      - edunet-network

  redis:
    image: redis:7-alpine
    container_name: edunet-redis
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    restart: unless-stopped
    networks:
      - edunet-network

  backend:
    build:
      context: ./server
      dockerfile: Dockerfile
    container_name: edunet-backend
    environment:
      NODE_ENV: production
      PORT: 5000
      DB_HOST: postgres
      DB_PORT: 5432
      DB_NAME: edunet
      DB_USER: edunet
      DB_PASSWORD: ${DB_PASSWORD}
      REDIS_HOST: redis
      REDIS_PORT: 6379
      REDIS_PASSWORD: ${REDIS_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - postgres
      - redis
    ports:
      - "5000:5000"
    restart: unless-stopped
    networks:
      - edunet-network

  frontend:
    build:
      context: ./client
      dockerfile: Dockerfile
    container_name: edunet-frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped
    networks:
      - edunet-network

  prometheus:
    image: prom/prometheus:latest
    container_name: edunet-prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
    restart: unless-stopped
    networks:
      - edunet-network

  grafana:
    image: grafana/grafana:latest
    container_name: edunet-grafana
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=${GRAFANA_PASSWORD}
    volumes:
      - grafana_data:/var/lib/grafana
    depends_on:
      - prometheus
    restart: unless-stopped
    networks:
      - edunet-network

volumes:
  postgres_data:
  redis_data:
  prometheus_data:
  grafana_data:

networks:
  edunet-network:
    driver: bridge
```

### 3.7 Création des Dockerfiles

**Dockerfile Backend (server/Dockerfile):**
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN npm run build

EXPOSE 5000

CMD ["npm", "start"]
```

**Dockerfile Frontend (client/Dockerfile):**
```dockerfile
FROM node:20-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

**nginx.conf pour le frontend (client/nginx.conf):**
```nginx
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    server {
        listen 80;
        server_name localhost;

        root /usr/share/nginx/html;
        index index.html;

        location / {
            try_files $uri $uri/ /index.html;
        }

        location /api {
            proxy_pass http://backend:5000;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
        }

        location /socket.io {
            proxy_pass http://backend:5000;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
        }
    }
}
```

### 3.8 Démarrage avec Docker Compose

```bash
cd /opt/edunet

# Construire et démarrer tous les services
docker compose up -d --build

# Vérifier les conteneurs
docker compose ps

# Voir les logs
docker compose logs -f
```

### 3.9 Alternative: Déploiement avec PM2

**Si vous préférez ne pas utiliser Docker:**

**Démarrer PostgreSQL et Redis localement:**
```bash
sudo systemctl start postgresql
sudo systemctl start redis-server
```

**Démarrer le backend avec PM2:**
```bash
cd /opt/edunet/server
pm2 start npm --name "edunet-backend" -- start
pm2 save
```

**Démarrer le frontend avec PM2:**
```bash
cd /opt/edunet/client
pm2 start npm --name "edunet-frontend" -- run preview -- --host 0.0.0.0 --port 5173
pm2 save
```

**Vérifier les processus:**
```bash
pm2 list
pm2 monit
```

### 3.10 Vérification du Déploiement

**Tester le backend:**
```bash
curl http://localhost:5000/health
# Doit retourner: {"status":"healthy",...}
```

**Tester le frontend:**
```bash
curl http://localhost:5173
# Doit retourner le HTML du frontend
```

**Vérifier les logs:**
```bash
# Avec Docker
docker compose logs backend
docker compose logs frontend

# Avec PM2
pm2 logs edunet-backend
pm2 logs edunet-frontend
```

---

## Phase 4 — Configuration de la Base de Données

### 4.1 Migrations de Base de Données

**Créer le script de migration:**
```bash
cd /opt/edunet/server
nano migrations/init.sql
```

**Contenu du script:**
```sql
-- Créer les tables principales

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'USER',
    tenant_id INTEGER,
    is_active BOOLEAN DEFAULT true,
    mfa_enabled BOOLEAN DEFAULT false,
    mfa_secret VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des demandes d'accès
CREATE TABLE IF NOT EXISTS requests (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    website_url VARCHAR(2048) NOT NULL,
    reason TEXT NOT NULL,
    duration INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    policy_id INTEGER,
    approved_by INTEGER REFERENCES users(id),
    approved_at TIMESTAMP,
    rejected_by INTEGER REFERENCES users(id),
    rejected_at TIMESTAMP,
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des sessions
CREATE TABLE IF NOT EXISTS sessions (
    id SERIAL PRIMARY KEY,
    request_id INTEGER REFERENCES requests(id),
    user_id INTEGER REFERENCES users(id),
    website_url VARCHAR(2048) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    terminated_at TIMESTAMP,
    terminated_by INTEGER REFERENCES users(id),
    termination_reason TEXT
);

-- Table des politiques
CREATE TABLE IF NOT EXISTS policies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    mode VARCHAR(50) NOT NULL, -- 'whitelist' ou 'blacklist'
    whitelist TEXT,
    blacklist TEXT,
    categories TEXT,
    tenant_id INTEGER,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des classes
CREATE TABLE IF NOT EXISTS classes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    grade VARCHAR(50),
    room VARCHAR(50),
    policy_id INTEGER REFERENCES policies(id),
    tenant_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des inscriptions
CREATE TABLE IF NOT EXISTS enrollments (
    id SERIAL PRIMARY KEY,
    class_id INTEGER REFERENCES classes(id),
    user_id INTEGER REFERENCES users(id),
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(class_id, user_id)
);

-- Table des logs d'audit
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100),
    entity_id INTEGER,
    details JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Créer des indexes pour optimiser les performances
CREATE INDEX idx_requests_user_id ON requests(user_id);
CREATE INDEX idx_requests_status ON requests(status);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_status ON sessions(status);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Insérer l'utilisateur admin par défaut
INSERT INTO users (username, password_hash, email, full_name, role) 
VALUES (
    'admin',
    '$2b$10$abcdefghijklmnopqrstuvwxyz123456789', -- Hash de 'admin123'
    'admin@edunet.local',
    'Administrator',
    'ADMIN'
) ON CONFLICT (username) DO NOTHING;

-- Créer une politique par défaut
INSERT INTO policies (name, description, mode, whitelist, blacklist, categories)
VALUES (
    'Default Policy',
    'Politique daccès par défaut',
    'whitelist',
    'google.com
youtube.com
github.com
wikipedia.org',
    '',
    'education
research'
) ON CONFLICT DO NOTHING;
```

**Exécuter la migration:**
```bash
psql -h localhost -U edunet -d edunet -f migrations/init.sql
```

### 4.2 Configuration des Backups

**Créer le script de backup:**
```bash
sudo mkdir -p /opt/backups/edunet
sudo chown postgres:postgres /opt/backups/edunet
```

**Script de backup automatique:**
```bash
sudo nano /opt/backups/backup-edunet.sh
```

**Contenu du script:**
```bash
#!/bin/bash

# Configuration
BACKUP_DIR="/opt/backups/edunet"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="edunet"
DB_USER="edunet"
RETENTION_DAYS=7

# Créer le répertoire de backup
mkdir -p $BACKUP_DIR

# Backup PostgreSQL
pg_dump -h localhost -U $DB_USER $DB_NAME | gzip > $BACKUP_DIR/edunet_$DATE.sql.gz

# Supprimer les anciens backups
find $BACKUP_DIR -name "edunet_*.sql.gz" -mtime +$RETENTION_DAYS -delete

# Log
echo "Backup completed: edunet_$DATE.sql.gz" >> $BACKUP_DIR/backup.log
```

**Rendre le script exécutable:**
```bash
sudo chmod +x /opt/backups/backup-edunet.sh
```

**Configurer le cron pour les backups automatiques:**
```bash
sudo crontab -e
```

**Ajouter cette ligne (backup quotidien à 2h du matin):**
```bash
0 2 * * * /opt/backups/backup-edunet.sh
```

### 4.3 Restauration de la Base de Données

**Pour restaurer un backup:**
```bash
gunzip < /opt/backups/edunet/edunet_YYYYMMDD_HHMMSS.sql.gz | psql -h localhost -U edunet -d edunet
```

---

## Phase 5 — Proxy Inverse Nginx

### 5.1 Configuration de Nginx pour le Frontend

**Créer le fichier de configuration:**
```bash
sudo nano /etc/nginx/sites-available/edunet
```

**Configuration complète:**
```nginx
# Upstream pour le backend
upstream edunet_backend {
    server localhost:5000;
    keepalive 64;
}

# Upstream pour le frontend
upstream edunet_frontend {
    server localhost:5173;
    keepalive 64;
}

# Serveur principal HTTP
server {
    listen 80;
    listen [::]:80;
    server_name edunet.votre-domaine.com;

    # Redirection vers HTTPS
    return 301 https://$server_name$request_uri;
}

# Serveur principal HTTPS
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name edunet.votre-domaine.com;

    # Configuration SSL
    ssl_certificate /etc/letsencrypt/live/edunet.votre-domaine.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/edunet.votre-domaine.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Headers de sécurité
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Frontend (fichiers statiques)
    location / {
        proxy_pass http://edunet_frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Backend API
    location /api {
        proxy_pass http://edunet_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # CORS
        add_header 'Access-Control-Allow-Origin' 'https://edunet.votre-domaine.com' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range,Authorization' always;
        add_header 'Access-Control-Expose-Headers' 'Content-Length,Content-Range' always;
        
        if ($request_method = 'OPTIONS') {
            add_header 'Access-Control-Allow-Origin' 'https://edunet.votre-domaine.com';
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS';
            add_header 'Access-Control-Allow-Headers' 'DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range,Authorization';
            add_header 'Access-Control-Max-Age' 1728000;
            add_header 'Content-Type' 'text/plain; charset=utf-8';
            add_header 'Content-Length' 0;
            return 204;
        }
    }

    # WebSocket (Socket.IO)
    location /socket.io {
        proxy_pass http://edunet_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Health check
    location /health {
        proxy_pass http://edunet_backend/health;
        access_log off;
    }

    # Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json application/javascript;
}
```

### 5.2 Activer la Configuration

```bash
sudo ln -s /etc/nginx/sites-available/edunet /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 5.3 Configuration SSL avec Let's Encrypt

**Installer Certbot:**
```bash
sudo apt install -y certbot python3-certbot-nginx
```

**Obtenir le certificat SSL:**
```bash
sudo certbot --nginx -d edunet.votre-domaine.com
```

**Suivez les instructions:**
- Entrez votre email
- Acceptez les termes
- Choisissez de rediriger HTTP vers HTTPS

**Renouvellement automatique:**
```bash
sudo certbot renew --dry-run
```

**Le renouvellement est configuré automatiquement via cron.**

### 5.4 Configuration du Firewall pour Nginx

```bash
sudo ufw allow 'Nginx Full'
sudo ufw status
```

---

## Phase 6 — Installation et Configuration pfSense

### 6.1 Téléchargement de pfSense

**Télécharger pfSense:**
```bash
# Visitez: https://www.pfsense.org/download/
# Téléchargez la version:
# - pfSense-CE-2.7.x-RELEASE-amd64.iso.gz
# - Pour installation sur machine virtuelle ou physique
```

### 6.2 Installation de pfSense

**Option A: Machine Virtuelle (VirtualBox/VMware)**

**Créer une nouvelle VM:**
- OS: FreeBSD 64-bit
- RAM: 4 Go minimum
- CPU: 2 cœurs minimum
- Disque: 20 Go
- Réseau: 2 adaptateurs (NAT + Bridged)

**Installer pfSense:**
1. Démarrez la VM avec l'ISO pfSense
2. Sélectionnez "Install pfSense"
3. Choisissez le disque
4. Configurez les interfaces réseau
5. Définissez le mot de passe admin
6. Configurez le LAN (ex: 192.168.1.1/24)
7. Terminez l'installation

**Option B: Machine Physique**

1. Gravez l'ISO sur une clé USB
2. Insérez la clé USB dans le serveur pfSense
3. Démarrez sur la clé USB
4. Suivez les mêmes étapes que pour la VM

### 6.3 Configuration Initiale de pfSense

**Accéder à l'interface web:**
```
URL: https://192.168.1.1
Username: admin
Password: celui configuré lors de l'installation
```

**Assistant de configuration initial:**
1. **Time Zone**: Europe/Paris
2. **DNS Servers**: 8.8.8.8, 8.8.4.4
3. **WAN Configuration**: DHCP ou Static selon votre FAI
4. **LAN Configuration**: 192.168.1.1/24
5. **Set Admin Password**: Définissez un mot de passe fort
6. **Reload**: Cliquez sur "Reload" pour appliquer

### 6.4 Configuration des Interfaces Réseau

**Interface WAN:**
```
Type: DHCP ou Static
IP: (fourni par votre FAI)
Gateway: (fourni par votre FAI)
```

**Interface LAN:**
```
Type: Static
IP: 192.168.1.1
Subnet: 24 (255.255.255.0)
Gateway: (laisser vide)
```

**Interface OPT1 (optionnel pour EDUNET):**
```
Type: Static
IP: 192.168.2.1
Subnet: 24 (255.255.255.0)
Description: EDUNET Network
```

### 6.5 Configuration DHCP

**Accéder à: Services → DHCP Server → LAN**

**Configuration:**
```
Enable: Coché
Range: 192.168.1.100 to 192.168.1.200
Subnet: 24
Gateway: 192.168.1.1
DNS Servers: 192.168.1.1 (pfSense)
```

**Options DHCP supplémentaires:**
```
Option 6 (DNS Server): 192.168.1.1
Option 3 (Router): 192.168.1.1
```

### 6.6 Configuration du Pare-feu

**Règles par défaut:**

**WAN Rules:**
```
Action: Pass
Interface: WAN
Protocol: Any
Source: Any
Destination: Any
Description: Allow all outbound traffic
```

**LAN Rules:**
```
Rule 1:
Action: Pass
Interface: LAN
Protocol: TCP/UDP
Source: LAN net
Destination: EDUNET Server (192.168.1.10)
Port: 80, 443, 5000
Description: Allow access to EDUNET

Rule 2:
Action: Pass
Interface: LAN
Protocol: TCP/UDP
Source: LAN net
Destination: Squid Proxy (192.168.1.11)
Port: 3128
Description: Allow access to Squid Proxy

Rule 3:
Action: Block
Interface: LAN
Protocol: Any
Source: LAN net
Destination: Any
Description: Block all other traffic (will be redirected to Squid)
```

### 6.7 Configuration du Captive Portal

**Accéder à: Services → Captive Portal**

**Configuration principale:**
```
Enable: Coché
Interface: LAN
Authentication Method: No authentication
Redirect URL: https://edunet.votre-domaine.com
```

**Page de redirection personnalisée:**
```
HTML: (optionnel, vous pouvez créer une page personnalisée)
```

**Configuration avancée:**
```
Concurrent user logins: Single
Session timeout: 1440 minutes (24 heures)
Idle timeout: 30 minutes
```

### 6.8 Configuration de la Redirection vers EDUNET

**Méthode 1: Via Captive Portal**

**Dans Captive Portal settings:**
```
After authentication Redirection URL: https://edunet.votre-domaine.com
```

**Méthode 2: Via Firewall Rules avec NAT**

**Accéder à: Firewall → NAT → Port Forward**

**Créer une règle de redirection:**
```
Interface: LAN
Protocol: TCP
Source: LAN net
Destination: Any
Redirect target: EDUNET Server (192.168.1.10)
Redirect target port: 443
Description: Redirect to EDUNET
```

### 6.9 Intégration avec EDUNET

**API pfSense pour communiquer avec EDUNET:**

**Créer un utilisateur API dans pfSense:**
```
System → User Manager → Add
Username: edunet-api
Password: (mot de passe fort)
Group: Admin
```

**Configuration de l'API EDUNET pour pfSense:**

**Dans le fichier .env d'EDUNET:**
```env
# Configuration pfSense
PFSENSE_API_URL=https://192.168.1.1
PFSENSE_API_USERNAME=edunet-api
PFSENSE_API_PASSWORD=votre_mot_de_passe
PFSENSE_API_KEY=votre_cle_api
```

**Créer le service de communication pfSense dans EDUNET:**
```typescript
// server/src/services/pfsense.service.ts
import axios from 'axios';

const PFSENSE_API_URL = process.env.PFSENSE_API_URL || 'https://192.168.1.1';
const PFSENSE_API_USERNAME = process.env.PFSENSE_API_USERNAME || 'edunet-api';
const PFSENSE_API_PASSWORD = process.env.PFSENSE_API_PASSWORD || '';

export const pfSenseService = {
  // Ajouter une règle de pare-feu temporaire
  addTemporaryRule: async (ip: string, duration: number) => {
    try {
      const response = await axios.post(
        `${PFSENSE_API_URL}/api/firewall/rule`,
        {
          action: 'add',
          rule: {
            interface: 'lan',
            protocol: 'any',
            source: ip,
            destination: 'any',
            description: `EDUNET temporary access - ${duration}min`,
            schedule: {
              start: new Date().toISOString(),
              end: new Date(Date.now() + duration * 60000).toISOString()
            }
          }
        },
        {
          auth: {
            username: PFSENSE_API_USERNAME,
            password: PFSENSE_API_PASSWORD
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error adding pfSense rule:', error);
      throw error;
    }
  },

  // Supprimer une règle de pare-feu
  removeRule: async (ruleId: string) => {
    try {
      const response = await axios.post(
        `${PFSENSE_API_URL}/api/firewall/rule`,
        {
          action: 'delete',
          ruleId
        },
        {
          auth: {
            username: PFSENSE_API_USERNAME,
            password: PFSENSE_API_PASSWORD
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error removing pfSense rule:', error);
      throw error;
    }
  },

  // Bloquer un utilisateur
  blockUser: async (ip: string) => {
    try {
      const response = await axios.post(
        `${PFSENSE_API_URL}/api/firewall/rule`,
        {
          action: 'add',
          rule: {
            interface: 'lan',
            protocol: 'any',
            source: ip,
            destination: 'any',
            action: 'block',
            description: 'EDUNET blocked user'
          }
        },
        {
          auth: {
            username: PFSENSE_API_USERNAME,
            password: PFSENSE_API_PASSWORD
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error blocking user:', error);
      throw error;
    }
  }
};
```

---

## Phase 7 — Installation et Configuration Squid

### 7.1 Installation de Squid

**Sur le serveur EDUNET ou sur un serveur séparé:**

```bash
sudo apt update
sudo apt install -y squid squid-common

# Vérifier la version
squid -v
```

### 7.2 Configuration de Squid

**Fichier de configuration principal:**
```bash
sudo cp /etc/squid/squid.conf /etc/squid/squid.conf.backup
sudo nano /etc/squid/squid.conf
```

**Configuration de base:**
```squid
# Configuration réseau
http_port 3128
visible_hostname edunet-squid

# Configuration de la mémoire
cache_mem 256 MB
maximum_object_size_in_memory 512 KB
maximum_object_size 10 MB

# Configuration du cache
cache_dir ufs /var/spool/squid 10000 16 256
access_log /var/log/squid/access.log squid
cache_log /var/log/squid/cache.log

# Configuration des ACLs
acl localnet src 192.168.1.0/24
acl localhost src 127.0.0.1/32
acl SSL_ports port 443
acl Safe_ports port 80          # http
acl Safe_ports port 21          # ftp
acl Safe_ports port 443         # https
acl Safe_ports port 70          # gopher
acl Safe_ports port 210         # wais
acl Safe_ports port 1025-65535  # unregistered ports
acl Safe_ports port 280         # http-mgmt
acl Safe_ports port 488         # gss-http
acl Safe_ports port 591         # filemaker
acl Safe_ports port 777         # multiling http

# ACL pour EDUNET
acl edunet_server dst 192.168.1.10
acl edunet_domain dstdomain .edunet.votre-domaine.com

# Règles d'accès
http_access deny !Safe_ports
http_access deny CONNECT !SSL_ports
http_access allow localhost
http_access allow localnet
http_access allow edunet_server
http_access allow edunet_domain

# Redirection vers EDUNET pour les sites bloqués
# Cette règle sera gérée dynamiquement par EDUNET
http_access deny all

# Configuration du redirecteur
url_rewrite_program /usr/local/bin/edunet-redirector.pl
url_rewrite_children 5
```

### 7.3 Script de Redirection vers EDUNET

**Créer le script de redirection:**
```bash
sudo nano /usr/local/bin/edunet-redirector.pl
```

**Contenu du script:**
```perl
#!/usr/bin/perl

$|=1;

while (<>) {
    chomp;
    @fields = split;
    $url = $fields[0];
    $ip = $fields[1];

    # Vérifier si l'URL est autorisée via EDUNET API
    # Pour l'instant, rediriger tout vers EDUNET
    print "302:https://edunet.votre-domaine.com/request?url=$url\n";
}
```

**Rendre le script exécutable:**
```bash
sudo chmod +x /usr/local/bin/edunet-redirector.pl
```

### 7.4 Intégration avec EDUNET

**Créer un script Python plus avancé:**
```bash
sudo nano /usr/local/bin/edunet-redirector.py
```

**Contenu du script:**
```python
#!/usr/bin/env python3

import sys
import requests
import urllib.parse

EDUNET_API_URL = "http://192.168.1.10:5000"

def check_url_access(url, client_ip):
    """Vérifier si l'URL est autorisée pour l'utilisateur"""
    try:
        response = requests.get(
            f"{EDUNET_API_URL}/api/check-access",
            params={
                'url': url,
                'ip': client_ip
            },
            timeout=2
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get('allowed'):
                return None  # Autorisé
            else:
                # Rediriger vers EDUNET
                redirect_url = f"https://edunet.votre-domaine.com/request?url={urllib.parse.quote(url)}"
                return redirect_url
        else:
            # En cas d'erreur, rediriger vers EDUNET
            redirect_url = f"https://edunet.votre-domaine.com/request?url={urllib.parse.quote(url)}"
            return redirect_url
    except Exception as e:
        print(f"Error checking access: {e}", file=sys.stderr)
        # En cas d'erreur, rediriger vers EDUNET
        redirect_url = f"https://edunet.votre-domaine.com/request?url={urllib.parse.quote(url)}"
        return redirect_url

def main():
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        
        parts = line.split()
        if len(parts) < 2:
            continue
        
        url = parts[0]
        client_ip = parts[1]
        
        redirect = check_url_access(url, client_ip)
        
        if redirect:
            print(f"302:{redirect}")
        else:
            print(url)  # Pas de redirection

if __name__ == "__main__":
    main()
```

**Installer les dépendances Python:**
```bash
sudo apt install -y python3 python3-pip
sudo pip3 install requests
```

**Rendre le script exécutable:**
```bash
sudo chmod +x /usr/local/bin/edunet-redirector.py
```

**Mettre à jour la configuration Squid:**
```bash
sudo nano /etc/squid/squid.conf
```

**Modifier la ligne du redirecteur:**
```squid
url_rewrite_program /usr/local/bin/edunet-redirector.py
url_rewrite_children 5
url_rewrite_concurrency 10
```

### 7.5 API EDUNET pour Squid

**Créer la route de vérification d'accès dans EDUNET:**
```typescript
// server/src/routes/access.ts
import { Router } from 'express';
import { getSocketIO } from '../websocket/socket';
const router = Router();

// Vérifier si l'accès est autorisé
router.get('/check-access', (req, res) => {
  try {
    const { url, ip } = req.query;
    
    // Vérifier si l'utilisateur a une session active
    const activeSession = sessions.find(
      s => s.status === 'active' && 
      s.user_ip === ip && 
      s.expires_at > new Date()
    );
    
    if (activeSession) {
      res.json({ allowed: true, session: activeSession });
    } else {
      res.json({ allowed: false, redirect: true });
    }
  } catch (error) {
    console.error('Error checking access:', error);
    res.json({ allowed: false, redirect: true });
  }
});

export default router;
```

**Ajouter la route dans index.ts:**
```typescript
import accessRoutes from './routes/access';
app.use('/api', accessRoutes);
```

### 7.6 Démarrage de Squid

```bash
sudo systemctl start squid
sudo systemctl enable squid
```

**Vérifier les logs:**
```bash
sudo tail -f /var/log/squid/access.log
```

**Tester Squid:**
```bash
curl -x http://192.168.1.11:3128 http://google.com
```

---

## Phase 8 — Flux Réseau Complet

### 8.1 Diagramme du Flux Réseau

```
┌─────────────┐
│   Étudiant   │
│  (192.168.1.100) │
└──────┬──────┘
       │
       │ 1. Requête HTTP (ex: youtube.com)
       │
       ▼
┌─────────────┐
│   pfSense   │
│  (192.168.1.1) │
└──────┬──────┘
       │
       │ 2. Règle de pare-feu: Bloquer par défaut
       │
       ▼
┌─────────────┐
│   Squid     │
│  (192.168.1.11) │
└──────┬──────┘
       │
       │ 3. Vérifier l'accès via EDUNET API
       │
       ▼
┌─────────────┐
│  EDUNET API │
│ (192.168.1.10) │
└──────┬──────┘
       │
       │ 4. Pas de session active → Redirection
       │
       ▼
┌─────────────┐
│  EDUNET Web │
│ (192.168.1.10) │
└──────┬──────┘
       │
       │ 5. Page de connexion
       │
       ▼
┌─────────────┐
│   Étudiant   │
│  (se connecte) │
└──────┬──────┘
       │
       │ 6. Créer une demande
       │
       ▼
┌─────────────┐
│  EDUNET API │
│ (192.168.1.10) │
└──────┬──────┘
       │
       │ 7. Notification WebSocket à l'admin
       │
       ▼
┌─────────────┐
│   Admin     │
│ (reçoit notification) │
└──────┬──────┘
       │
       │ 8. Approuver la demande
       │
       ▼
┌─────────────┐
│  EDUNET API │
│ (192.168.1.10) │
└──────┬──────┘
       │
       │ 9. Créer une session active
       │    Envoyer règle à pfSense
       │
       ▼
┌─────────────┐
│   pfSense   │
│  (192.168.1.1) │
└──────┬──────┘
       │
       │ 10. Ajouter règle temporaire
       │
       ▼
┌─────────────┐
│   Étudiant   │
│  (accès temporaire) │
└──────┬──────┘
       │
       │ 11. Accès à youtube.com
       │
       ▼
┌─────────────┐
│   YouTube   │
└─────────────┘

┌─────────────┐
│  Timer EDUNET │
│ (vérifie les sessions) │
└──────┬──────┘
       │
       │ 12. Session expirée
       │
       ▼
┌─────────────┐
│  EDUNET API │
│ (192.168.1.10) │
└──────┬──────┘
       │
       │ 13. Supprimer la règle pfSense
       │
       ▼
┌─────────────┐
│   pfSense   │
│  (192.168.1.1) │
└──────┬──────┘
       │
       │ 14. Supprimer la règle temporaire
       │
       ▼
┌─────────────┐
│   Étudiant   │
│  (accès révoqué) │
└─────────────┘
```

### 8.2 Fonctionnement de l'Accès Temporaire

**Création d'une session:**
```typescript
// Quand l'admin approuve une demande
router.post('/:id/approve', async (req, res) => {
  try {
    const request = requests.find(r => r.id === parseInt(req.params.id));
    
    // Créer la session
    const session = {
      id: sessionIdCounter++,
      request_id: request.id,
      user_id: request.user_id,
      website_url: request.website_url,
      user_ip: request.user_ip,
      status: 'active',
      started_at: new Date(),
      expires_at: new Date(Date.now() + request.duration * 60000)
    };
    
    sessions.push(session);
    
    // Ajouter la règle pfSense
    await pfSenseService.addTemporaryRule(
      request.user_ip,
      request.duration
    );
    
    // Émettre notification WebSocket
    const io = getSocketIO();
    io.emit('request-approved', { request, session });
    
    res.json({ message: 'Request approved', session });
  } catch (error) {
    console.error('Error approving request:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});
```

**Vérification et expiration des sessions:**
```typescript
// Cron job pour vérifier les sessions expirées
setInterval(async () => {
  const now = new Date();
  
  // Trouver les sessions expirées
  const expiredSessions = sessions.filter(
    s => s.status === 'active' && s.expires_at < now
  );
  
  for (const session of expiredSessions) {
    // Marquer comme expirée
    session.status = 'expired';
    session.terminated_at = now;
    
    // Supprimer la règle pfSense
    await pfSenseService.removeRule(session.pfsense_rule_id);
    
    // Émettre notification
    const io = getSocketIO();
    io.emit('session-expired', session);
  }
}, 60000); // Vérifier toutes les minutes
```

### 8.3 Configuration du Timer

**Utiliser node-cron pour les tâches programmées:**
```bash
cd /opt/edunet/server
npm install node-cron
```

**Créer le service de timer:**
```typescript
// server/src/services/timer.service.ts
import cron from 'node-cron';
import { pfSenseService } from './pfsense.service';
import { getSocketIO } from '../websocket/socket';

export class TimerService {
  static start() {
    // Vérifier les sessions expirées toutes les minutes
    cron.schedule('* * * * *', async () => {
      await this.checkExpiredSessions();
    });
    
    console.log('Timer service started');
  }
  
  static async checkExpiredSessions() {
    const now = new Date();
    
    // Trouver les sessions expirées
    const expiredSessions = sessions.filter(
      s => s.status === 'active' && s.expires_at < now
    );
    
    for (const session of expiredSessions) {
      try {
        // Marquer comme expirée
        session.status = 'expired';
        session.terminated_at = now;
        
        // Supprimer la règle pfSense
        if (session.pfsense_rule_id) {
          await pfSenseService.removeRule(session.pfsense_rule_id);
        }
        
        // Émettre notification
        const io = getSocketIO();
        io.emit('session-expired', session);
        
        console.log(`Session ${session.id} expired for user ${session.user_id}`);
      } catch (error) {
        console.error(`Error expiring session ${session.id}:`, error);
      }
    }
  }
}
```

**Démarrer le service de timer dans index.ts:**
```typescript
import { TimerService } from './services/timer.service';

// Après l'initialisation des services
TimerService.start();
```

---

## Phase 9 — Durcissement de la Sécurité

### 9.1 Sécurité du Serveur

**Mettre à jour régulièrement:**
```bash
sudo apt update && sudo apt upgrade -y
sudo apt autoremove -y
```

**Désactiver les services inutiles:**
```bash
# Lister les services actifs
systemctl list-unit-files --type=service

# Désactiver les services inutiles
sudo systemctl disable bluetooth
sudo systemctl disable cups
```

### 9.2 Configuration du Pare-feu

**Règles UFW strictes:**
```bash
# Réinitialiser UFW
sudo ufw --force reset

# Règles par défaut
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Autoriser SSH (changer le port si nécessaire)
sudo ufw allow 22/tcp

# Autoriser HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Autoriser les ports d'application
sudo ufw allow 5000/tcp
sudo ufw allow 5173/tcp

# Autoriser depuis le réseau local uniquement
sudo ufw allow from 192.168.1.0/24 to any port 3128  # Squid
sudo ufw allow from 192.168.1.0/24 to any port 5000  # EDUNET Backend

# Activer UFW
sudo ufw enable
sudo ufw status verbose
```

### 9.3 Sécurité Docker

**Créer un utilisateur Docker dédié:**
```bash
sudo useradd -m -s /bin/bash dockeruser
sudo usermod -aG docker dockeruser
```

**Configuration du démon Docker:**
```bash
sudo nano /etc/docker/daemon.json
```

**Contenu:**
```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  },
  "live-restore": true,
  "userland-proxy": false,
  "no-new-privileges": true
}
```

**Redémarrer Docker:**
```bash
sudo systemctl restart docker
```

### 9.4 Configuration de Fail2ban

**Créer une configuration personnalisée:**
```bash
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
sudo nano /etc/fail2ban/jail.local
```

**Configuration:**
```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5
destemail = admin@edunet.local
sendername = Fail2Ban
action = %(action_mwl)s

[sshd]
enabled = true
port = ssh
logpath = /var/log/auth.log
maxretry = 3

[nginx-http-auth]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log

[nginx-noscript]
enabled = true
port = http,https
logpath = /var/log/nginx/access.log
maxretry = 6

[nginx-badbots]
enabled = true
port = http,https
logpath = /var/log/nginx/access.log
maxretry = 2
```

**Démarrer Fail2ban:**
```bash
sudo systemctl restart fail2ban
sudo systemctl enable fail2ban
```

**Vérifier les prisons actives:**
```bash
sudo fail2ban-client status
```

### 9.5 Durcissement SSH

**Éditer la configuration SSH:**
```bash
sudo nano /etc/ssh/sshd_config
```

**Configuration sécurisée:**
```bash
# Port: 2222 (changer le port par défaut)
Port 2222

# Authentification
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
AuthorizedKeysFile .ssh/authorized_keys

# Sécurité
Protocol 2
MaxAuthTries 3
ClientAliveInterval 300
ClientAliveCountMax 2

# Restrictions
AllowUsers admin dockeruser
AllowGroups sshusers

# Options supplémentaires
X11Forwarding no
AllowTcpForwarding no
GatewayPorts no
```

**Redémarrer SSH:**
```bash
sudo systemctl restart sshd
```

**Mettre à jour UFW pour le nouveau port:**
```bash
sudo ufw allow 2222/tcp
sudo ufw delete allow 22/tcp
```

### 9.6 Sécurité JWT

**Configuration JWT sécurisée:**
```env
# Utiliser un secret très long et complexe
JWT_SECRET=$(openssl rand -base64 64)

# Durée de validité courte
JWT_EXPIRES_IN=1h

# Refresh token plus long
JWT_REFRESH_EXPIRES_IN=7d
```

**Implémentation du refresh token:**
```typescript
// server/src/routes/auth.ts
router.post('/refresh', (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    // Vérifier le refresh token
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);
    
    // Générer un nouveau access token
    const accessToken = jwt.sign(
      { id: decoded.id, username: decoded.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    
    res.json({ accessToken });
  } catch (error) {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
});
```

### 9.7 Meilleures Pratiques HTTPS

**Configuration SSL avancée dans Nginx:**
```nginx
# Ajouter dans la configuration HTTPS
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384';
ssl_prefer_server_ciphers on;
ssl_session_cache shared:SSL:10m;
ssl_session_timeout 10m;
ssl_stapling on;
ssl_stapling_verify on;
resolver 8.8.8.8 8.8.4.4 valid=300s;
resolver_timeout 5s;
```

**Headers de sécurité supplémentaires:**
```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' wss://edunet.votre-domaine.com; frame-ancestors 'self';" always;
add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;
```

### 9.8 Stratégie de Backup

**Backup complet du système:**
```bash
#!/bin/bash
# /opt/backups/full-backup.sh

BACKUP_DIR="/opt/backups/full"
DATE=$(date +%Y%m%d_%H%M%S)

# Backup PostgreSQL
pg_dump -h localhost -U edunet edunet | gzip > $BACKUP_DIR/postgres_$DATE.sql.gz

# Backup Redis
redis-cli --rdb $BACKUP_DIR/redis_$DATE.rdb

# Backup fichiers EDUNET
tar -czf $BACKUP_DIR/edunet_$DATE.tar.gz /opt/edunet

# Backup configuration Nginx
tar -czf $BACKUP_DIR/nginx_$DATE.tar.gz /etc/nginx

# Backup configuration pfSense (via API)
curl -X GET https://192.168.1.1/api/backup/config -o $BACKUP_DIR/pfsense_$DATE.xml

# Nettoyer les anciens backups (30 jours)
find $BACKUP_DIR -name "*_$DATE.*" -mtime +30 -delete

echo "Full backup completed: $DATE"
```

**Configuration du cron:**
```bash
sudo crontab -e
```

```bash
# Backup complet quotidien à 3h du matin
0 3 * * * /opt/backups/full-backup.sh

# Backup PostgreSQL toutes les 6 heures
0 */6 * * * /opt/backups/backup-edunet.sh
```

---

## Phase 10 — Dépannage

### 10.1 Erreurs Docker Courantes

**Problème: Conteneurs ne démarrent pas**
```bash
# Vérifier les logs
docker compose logs

# Vérifier l'état des conteneurs
docker compose ps

# Redémarrer les conteneurs
docker compose restart

# Reconstruire les conteneurs
docker compose up -d --build
```

**Problème: Erreur de port déjà utilisé**
```bash
# Identifier le processus utilisant le port
sudo lsof -i :5000

# Tuer le processus
sudo kill -9 <PID>

# Ou utiliser fuser
sudo fuser -k 5000/tcp
```

**Problème: Conteneur sans connexion réseau**
```bash
# Vérifier le réseau Docker
docker network ls
docker network inspect edunet-network

# Recréer le réseau
docker network rm edunet-network
docker compose up -d
```

### 10.2 Problèmes Nginx

**Problème: Erreur 502 Bad Gateway**
```bash
# Vérifier si le backend fonctionne
curl http://localhost:5000/health

# Vérifier la configuration Nginx
sudo nginx -t

# Vérifier les logs Nginx
sudo tail -f /var/log/nginx/error.log

# Redémarrer Nginx
sudo systemctl restart nginx
```

**Problème: Certificat SSL expiré**
```bash
# Renouveler manuellement
sudo certbot renew

# Vérifier la date d'expiration
sudo certbot certificates
```

**Problème: Redirection HTTPS en boucle**
```bash
# Vérifier la configuration Nginx
# Assurez-vous que le port 80 redirige vers 443
# mais que le serveur backend n'écoute que sur localhost
```

### 10.3 Erreurs PostgreSQL

**Problème: Connexion refusée**
```bash
# Vérifier si PostgreSQL fonctionne
sudo systemctl status postgresql

# Vérifier les logs
sudo tail -f /var/log/postgresql/postgresql-14-main.log

# Vérifier la configuration
sudo nano /etc/postgresql/14/main/pg_hba.conf

# Redémarrer PostgreSQL
sudo systemctl restart postgresql
```

**Problème: Base de données verrouillée**
```bash
# Se connecter à PostgreSQL
sudo -u postgres psql

# Vérifier les connexions actives
SELECT * FROM pg_stat_activity WHERE datname = 'edunet';

# Tuer les connexions bloquées
SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'edunet' AND state = 'idle';
```

### 10.4 Erreurs Redis

**Problème: Connexion refusée**
```bash
# Vérifier si Redis fonctionne
sudo systemctl status redis-server

# Tester la connexion
redis-cli ping

# Vérifier la configuration
sudo nano /etc/redis/redis.conf

# Redémarrer Redis
sudo systemctl restart redis-server
```

**Problème: Mémoire pleine**
```bash
# Vérifier l'utilisation de la mémoire
redis-cli INFO memory

# Vider le cache
redis-cli FLUSHALL

# Configurer la maxmemory dans redis.conf
maxmemory 256mb
maxmemory-policy allkeys-lru
```

### 10.5 Problèmes Socket.IO

**Problème: Connexion WebSocket échoue**
```bash
# Vérifier les logs du backend
docker compose logs backend

# Vérifier la configuration Nginx pour WebSocket
# Assurez-vous que ces lignes sont présentes:
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";

# Vérifier le firewall
sudo ufw status
```

**Problème: Notifications non reçues**
```bash
# Vérifier la console du navigateur pour les erreurs WebSocket
# Vérifier que le client écoute les bons événements
# Vérifier que le backend émet les bons événements
```

### 10.6 Problèmes pfSense

**Problème: pfSense ne répond pas**
```bash
# Vérifier la connectivité
ping 192.168.1.1

# Vérifier l'interface web
# Accéder via: https://192.168.1.1

# Redémarrer pfSense via SSH
ssh admin@192.168.1.1
reboot
```

**Problème: Règles de pare-feu ne fonctionnent pas**
```bash
# Vérifier l'ordre des règles
# Les règles sont évaluées de haut en bas
# Assurez-vous que les règles de blocage sont après les règles d'autorisation

# Vérifier les logs du pare-feu
Status → System Logs → Firewall
```

**Problème: Captive Portal ne redirige pas**
```bash
# Vérifier que le Captive Portal est activé
Services → Captive Portal

# Vérifier l'URL de redirection
# Assurez-vous que l'URL est correcte et accessible

# Vérifier les règles de pare-feu pour le Captive Portal
Firewall → Rules → Captive Portal
```

### 10.7 Problèmes Squid

**Problème: Squid ne démarre pas**
```bash
# Vérifier la configuration
sudo squid -k parse

# Vérifier les logs
sudo tail -f /var/log/squid/cache.log

# Vérifier les permissions
sudo chown -R proxy:proxy /var/spool/squid
sudo chown -R proxy:proxy /var/log/squid

# Initialiser le cache
sudo squid -z

# Redémarrer Squid
sudo systemctl restart squid
```

**Problème: Redirection ne fonctionne pas**
```bash
# Vérifier le script de redirection
sudo /usr/local/bin/edunet-redirector.py

# Vérifier les logs d'accès
sudo tail -f /var/log/squid/access.log

# Tester manuellement
echo "http://google.com 192.168.1.100" | /usr/local/bin/edunet-redirector.py
```

### 10.8 Problèmes de Routage Réseau

**Problème: Pas d'accès Internet**
```bash
# Vérifier la connectivité
ping 8.8.8.8

# Vérifier le DNS
nslookup google.com

# Vérifier les routes
ip route show

# Vérifier le pare-feu
sudo ufw status
```

**Problème: pfSense ne peut pas accéder à EDUNET**
```bash
# Vérifier la connectivité depuis pfSense
ssh admin@192.168.1.1
ping 192.168.1.10

# Vérifier les règles de pare-feu pfSense
Firewall → Rules → LAN

# Vérifier les règles de pare-feu EDUNET
sudo ufw status
```

### 10.9 Problèmes SSL

**Problème: Erreur de certificat**
```bash
# Vérifier le certificat
sudo certbot certificates

# Renouveler manuellement
sudo certbot renew --force-renewal

# Vérifier la configuration Nginx
sudo nginx -t
```

**Problème: Mixed Content (HTTP/HTTPS)**
```bash
# Assurez-vous que toutes les ressources sont chargées en HTTPS
# Vérifier la console du navigateur pour les erreurs
# Mettre à jour les URLs dans le code pour utiliser HTTPS
```

---

## Phase 11 — Résultat Final

### 11.1 Scénario Complet en Production

**Étape 1: Étudiant essaie d'accéder à YouTube**

```
1. L'étudiant ouvre son navigateur et tape: youtube.com
2. La requête passe par pfSense (192.168.1.1)
3. pfSense applique les règles de pare-feu
4. Par défaut, tout le trafic est bloqué
5. La requête est redirigée vers Squid (192.168.1.11:3128)
```

**Étape 2: Squid vérifie l'accès**

```
6. Squid reçoit la requête pour youtube.com
7. Squid appelle l'API EDUNET: GET /api/check-access?url=youtube.com&ip=192.168.1.100
8. EDUNET vérifie s'il existe une session active pour cette IP
9. Aucune session active → EDUNET retourne { allowed: false, redirect: true }
10. Squid redirige l'étudiant vers: https://edunet.votre-domaine.com/request?url=youtube.com
```

**Étape 3: Étudiant arrive sur EDUNET**

```
11. L'étudiant voit la page de connexion EDUNET
12. L'étudiant se connecte avec ses identifiants (student/student123)
13. EDUNET génère un token JWT
14. L'étudiant est redirigé vers le formulaire de demande
15. L'URL demandée (youtube.com) est pré-remplie
16. L'étudiant remplit: Raison (ex: "Recherche pour projet") et Durée (ex: 30 minutes)
17. L'étudiant soumet la demande
```

**Étape 4: Demande envoyée à l'admin**

```
18. EDUNET crée la demande dans la base de données
19. EDUNET émet un événement WebSocket: request-created
20. L'admin connecté reçoit une notification en temps réel
21. L'admin voit la nouvelle demande dans son tableau de bord
```

**Étape 5: Admin approuve la demande**

```
22. L'admin clique sur "Approve"
23. EDUNET crée une session active:
   - user_id: 3 (student)
   - website_url: youtube.com
   - user_ip: 192.168.1.100
   - status: active
   - started_at: 2026-05-26 10:00:00
   - expires_at: 2026-05-26 10:30:00
24. EDUNET appelle l'API pfSense pour ajouter une règle temporaire
25. pfSense ajoute la règle:
   - source: 192.168.1.100
   - destination: any
   - action: pass
   - schedule: 10:00:00 to 10:30:00
26. EDUNET émet un événement WebSocket: request-approved
27. L'étudiant reçoit une notification: "Votre demande a été approuvée"
```

**Étape 6: Étudiant accède à YouTube**

```
28. L'étudiant rafraîchit la page ou clique sur le lien
29. La requête pour youtube.com passe par pfSense
30. pfSense trouve la règle temporaire pour 192.168.1.100
31. La requête est autorisée
32. L'étudiant peut accéder à YouTube pendant 30 minutes
```

**Étape 7: Timer vérifie la session**

```
33. EDUNET a un cron job qui vérifie les sessions toutes les minutes
34. À 10:30:00, le timer détecte que la session est expirée
35. EDUNET marque la session comme expired
36. EDUNET appelle l'API pfSense pour supprimer la règle
37. pfSense supprime la règle temporaire
38. EDUNET émet un événement WebSocket: session-expired
39. L'étudiant reçoit une notification: "Votre session a expiré"
```

**Étape 8: Étudiant bloqué à nouveau**

```
40. L'étudiant essaie de continuer à naviguer sur YouTube
41. La requête passe par pfSense
42. pfSense ne trouve plus de règle pour 192.168.1.100
43. La requête est bloquée
44. Squid redirige à nouveau vers EDUNET
45. Le cycle recommence si l'étudiant veut un nouvel accès
```

### 11.2 Architecture Finale

```
┌─────────────────────────────────────────────────────────────┐
│                    RÉseau Éducatif                         │
│                                                             │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐             │
│  │ Étudiant │    │ Teacher  │    │  Admin   │             │
│  │ .1.100   │    │  .1.101  │    │  .1.102  │             │
│  └────┬─────┘    └────┬─────┘    └────┬─────┘             │
│       │                │                │                   │
│       └────────────────┴────────────────┘                   │
│                        │                                     │
│                  ┌─────▼─────┐                               │
│                  │  pfSense  │                               │
│                  │  .1.1     │                               │
│                  │ Firewall  │                               │
│                  │ Captive   │                               │
│                  │ Portal    │                               │
│                  └─────┬─────┘                               │
│                        │                                     │
│         ┌──────────────┼──────────────┐                     │
│         │              │              │                     │
│    ┌────▼────┐   ┌────▼────┐   ┌────▼────┐               │
│    │ Squid   │   │ EDUNET  │   │  Nginx  │               │
│    │  .1.11  │   │  .1.10  │   │  .1.10  │               │
│    │ Proxy   │   │ Backend │   │  Front  │               │
│    │ Filter  │   │ :5000   │   │  :443   │               │
│    └────┬────┘   └────┬────┘   └────┬────┘               │
│         │             │             │                     │
│         └─────────────┼─────────────┘                     │
│                       │                                   │
│                ┌──────▼──────┐                           │
│                │ PostgreSQL   │                           │
│                │   :5432     │                           │
│                └──────┬──────┘                           │
│                       │                                   │
│                ┌──────▼──────┐                           │
│                │    Redis     │                           │
│                │   :6379      │                           │
│                └─────────────┘                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                              │
                              │
                    ┌─────────▼─────────┐
                    │   Internet       │
                    │  (WAN)           │
                    └───────────────────┘
```

### 11.3 Points d'Intégration Clés

**1. pfSense ↔ EDUNET**
- API REST pour la gestion des règles de pare-feu
- Webhooks pour les notifications
- Authentification par clé API

**2. Squid ↔ EDUNET**
- API REST pour la vérification d'accès
- Script de redirection personnalisé
- Cache des décisions d'accès

**3. EDUNET ↔ PostgreSQL**
- Persistance des données
- Transactions ACID
- Backups automatiques

**4. EDUNET ↔ Redis**
- Cache des sessions actives
- Queue des notifications
- Gestion du rate limiting

**5. Frontend ↔ Backend**
- REST API
- WebSocket (Socket.IO)
- JWT pour l'authentification

### 11.4 Monitoring et Maintenance

**Outils de monitoring:**
- Prometheus + Grafana pour les métriques
- Logs centralisés avec ELK Stack
- Alertes avec Alertmanager
- Uptime monitoring avec UptimeRobot

**Maintenance régulière:**
- Mises à jour de sécurité hebdomadaires
- Vérification des logs quotidiens
- Tests de restauration de backup mensuels
- Audit de sécurité trimestriel

### 11.5 Checklist de Déploiement

**Avant le déploiement:**
- [ ] Serveur Ubuntu installé et configuré
- [ ] Toutes les dépendances installées
- [ ] Base de données PostgreSQL configurée
- [ ] Redis configuré et sécurisé
- [ ] Certificats SSL obtenus
- [ ] Nginx configuré
- [ ] pfSense installé et configuré
- [ ] Squid installé et configuré
- [ ] EDUNET déployé et testé
- [ ] Scripts de backup configurés
- [ ] Firewall configuré
- [ ] Monitoring configuré

**Après le déploiement:**
- [ ] Test de connexion utilisateur
- [ ] Test de création de demande
- [ ] Test d'approbation admin
- [ ] Test d'accès temporaire
- [ ] Test d'expiration de session
- [ ] Test de notifications WebSocket
- [ ] Test de redirection pfSense
- [ ] Test de filtrage Squid
- [ ] Vérification des logs
- [ ] Vérification des métriques

---

## 🎉 Conclusion

Félicitations! Vous avez maintenant un système EDUNET Enterprise entièrement déployé et fonctionnel en environnement de production.

**Ce que vous avez accompli:**
✅ Installation et configuration d'un serveur Ubuntu sécurisé
✅ Déploiement d'EDUNET avec Docker
✅ Configuration de PostgreSQL et Redis
✅ Mise en place de Nginx avec SSL
✅ Installation et configuration de pfSense
✅ Installation et configuration de Squid
✅ Intégration complète de tous les composants
✅ Système de contrôle d'accès réseau fonctionnel
✅ Notifications en temps réel
✅ Gestion automatique des sessions
✅ Sécurité renforcée
✅ Stratégie de backup

**Prochaines étapes optionnelles:**
- Configuration de l'authentification OAuth2 (Google/Microsoft)
- Mise en place de l'authentification à deux facteurs (MFA)
- Configuration de l'envoi d'emails
- Intégration avec un système de gestion de classe existant
- Configuration de la haute disponibilité (HA)
- Mise en place d'un cluster Kubernetes
- Configuration de la surveillance avancée

---

**Guide créé pour EDUNET Enterprise v2.0.0**
**Date: Mai 2026**
**Version: 1.0**
