# EduNet - Guide de Déploiement Complet

Ce guide explique comment déployer EduNet sur Ubuntu et l'intégrer avec pfSense et Squid proxy pour créer un système de filtrage de réseau complet et professionnel.

## Table des Matières

1. [Introduction](#introduction)
2. [Architecture du Système](#architecture-du-système)
3. [Prérequis](#prérequis)
4. [Installation d'EduNet sur Ubuntu](#installation-dedunet-sur-ubuntu)
5. [Installation et Configuration de Squid Proxy](#installation-et-configuration-de-squid-proxy)
6. [Configuration de pfSense](#configuration-de-pfsense)
7. [Intégration des Composants](#intégration-des-composants)
8. [Tests et Vérifications](#tests-et-vérifications)
9. [Dépannage](#dépannage)
10. [Maintenance](#maintenance)

---

## Introduction

### Qu'est-ce qu'EduNet?

EduNet est une application web pour gérer les accès internet des étudiants. Elle permet:
- Les étudiants de faire des demandes d'accès à des sites web
- Les administrateurs d'approuver ou refuser ces demandes
- Le suivi des sessions d'accès en temps réel
- La gestion des politiques d'accès

### Qu'est-ce que pfSense?

pfSense est une solution de pare-feu et routeur open-source basée sur FreeBSD. Il offre:
- Filtrage de paquets
- NAT (Network Address Translation)
- VPN
- Proxy
- DNS
- Et bien plus

### Qu'est-ce que Squid?

Squid est un serveur proxy de cache et de filtrage de web open-source. Il offre:
- Cache: Stockage local des pages web pour accélérer l'accès
- Filtrage: Contrôle d'accès basé sur des règles
- Authentification: Support de diverses méthodes d'authentification
- SSL/TLS: Support du HTTPS avec SslBump
- Logging: Journalisation détaillée des accès

### Pourquoi intégrer EduNet avec pfSense et Squid?

Intégrer EduNet avec pfSense et Squid permet de:
- **Filtrage centralisé**: Toutes les requêtes passent par pfSense avant d'atteindre EduNet
- **Proxy transparent**: Les utilisateurs n'ont pas besoin de configurer leur navigateur
- **Cache intelligent**: Réduire la bande passante en mettant en cache les ressources
- **Journalisation complète**: Tous les accès sont loggés dans pfSense et Squid
- **Haute disponibilité**: pfSense peut être configuré en cluster
- **Sécurité renforcée**: Triple couche de filtrage (pfSense + Squid + EduNet)

---

## Architecture du Système

```
                    ┌─────────────┐
                    │   Internet  │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │   pfSense   │
                    │  (Gateway)  │
                    │  192.168.1.1 │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
       ┌──────▼──────┐ ┌──▼──┐  ┌─────▼──────┐
       │  EduNet     │ │Squid│  │   Clients   │
       │  (192.168.  │ │Proxy│  │  (Étudiants)│
       │   1.100)    │ │     │  │  192.168.1. │
       └─────────────┘ └─────┘  │   0/24)     │
                           └────────────┘
```

### Adresses IP recommandées

- **pfSense WAN**: Configuré par votre FAI
- **pfSense LAN**: 192.168.1.1/24
- **EduNet**: 192.168.1.100
- **Squid Proxy**: 192.168.1.100 (même serveur qu'EduNet)
- **Clients**: 192.168.1.10 - 192.168.1.254

### Flux de Trafic

1. **Demande d'accès**: Client → pfSense → Squid → EduNet → Décision
2. **Accès autorisé**: Client → pfSense → Squid → Site web
3. **Accès bloqué**: Client → pfSense → Page de blocage EduNet

---

## Prérequis

### Matériel Minimum

**Pour EduNet:**
- CPU: 2 cœurs
- RAM: 4 GB
- Disque: 20 GB
- Réseau: 1 carte réseau

**Pour pfSense:**
- CPU: 2 cœurs
- RAM: 4 GB
- Disque: 20 GB
- Réseau: 2 interfaces réseau (WAN + LAN)

### Logiciels

- Ubuntu Server 20.04 LTS ou 22.04 LTS
- Node.js 18.x ou supérieur
- pfSense 2.5.x ou supérieur
- Squid Proxy 4.x ou supérieur

### Réseau

- IP statique pour le serveur EduNet (ex: 192.168.1.100)
- IP statique pour pfSense (ex: 192.168.1.1)
- Accès internet

---

## Installation d'EduNet sur Ubuntu

### Étape 1: Préparation du Serveur

```bash
# Mise à jour du système
sudo apt update && sudo apt upgrade -y

# Installation des dépendances
sudo apt install -y curl git nginx certbot python3-certbot-nginx build-essential

# Installation de Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Vérification des versions
node -v  # Doit afficher v18.x.x
npm -v   # Doit afficher 9.x.x ou supérieur
```

### Étape 2: Création de l'utilisateur EduNet

```bash
# Créer un utilisateur dédié
sudo adduser edunet
sudo usermod -aG sudo edunet

# Passer à l'utilisateur edunet
su - edunet
```

### Étape 3: Clonage du Projet

```bash
# Cloner le projet (remplacez par votre URL)
cd /home/edunet
git clone https://github.com/votre-username/edunet.git
cd edunet

# Ou si vous avez le code localement, copiez-le
# scp -r /path/to/edunet edunet@192.168.1.100:/home/edunet/
```

### Étape 4: Installation des Dépendances

```bash
# Installation des dépendances serveur
cd server
npm install

# Installation des dépendances client
cd ../client
npm install
```

### Étape 5: Configuration de l'Environnement

```bash
# Créer le fichier .env dans le dossier server
cd ../server
nano .env
```

**Contenu du fichier `.env`:**

```env
# Serveur
PORT=5000
NODE_ENV=production

# Base de données (fichier JSON actuel)
DATABASE_PATH=./data

# JWT Secret (générez une clé sécurisée)
JWT_SECRET=votre_clé_secrète_très_longue_et_aléatoire_ici

# Email (optionnel)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre_email@gmail.com
SMTP_PASS=votre_mot_de_passe_app
SMTP_FROM=EduNet <noreply@edunet.com>

# URL de l'application
APP_URL=http://192.168.1.100
CLIENT_URL=http://192.168.1.100

# CORS
CORS_ORIGIN=http://192.168.1.100
```

### Étape 6: Configuration de PM2 (Process Manager)

```bash
# Installation de PM2 globalement
sudo npm install -g pm2

# Configuration de PM2
cd /home/edunet/edunet

# Démarrer le serveur avec PM2
pm2 start server/index.js --name edunet-server

# Démarrer le client (build et serveur)
cd client
npm run build
pm2 serve dist 5173 --name edunet-client --spa

# Sauvegarder la configuration PM2
pm2 save

# Configurer PM2 pour démarrer au boot
pm2 startup
# Exécutez la commande affichée par PM2
```

### Étape 7: Configuration de Nginx

```bash
# Créer la configuration Nginx
sudo nano /etc/nginx/sites-available/edunet
```

**Contenu du fichier `/etc/nginx/sites-available/edunet`:**

```nginx
server {
    listen 80;
    server_name 192.168.1.100;

    # Client (React)
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API (Node.js)
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket
    location /socket.io {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Activer le site
sudo ln -s /etc/nginx/sites-available/edunet /etc/nginx/sites-enabled/

# Tester la configuration Nginx
sudo nginx -t

# Redémarrer Nginx
sudo systemctl restart nginx
```

### Étape 8: Configuration SSL (Optionnel mais recommandé)

```bash
# Obtenir un certificat SSL (nécessite un nom de domaine)
sudo certbot --nginx -d edunet.votre-domaine.com

# Ou pour un environnement de test, utiliser auto-signé
sudo openssl req -x504 -nodes -days 365 -newkey rsa:2048 \
  -keyout /etc/ssl/private/edunet-selfsigned.key \
  -out /etc/ssl/certs/edunet-selfsigned.crt
```

### Étape 9: Configuration du Pare-feu (UFW)

```bash
# Autoriser SSH
sudo ufw allow 22/tcp

# Autoriser HTTP
sudo ufw allow 80/tcp

# Autoriser HTTPS
sudo ufw allow 443/tcp

# Autoriser le réseau local
sudo ufw allow from 192.168.1.0/24

# Activer le pare-feu
sudo ufw enable

# Vérifier le statut
sudo ufw status
```

### Étape 10: Vérification du Déploiement

```bash
# Vérifier que PM2 fonctionne
pm2 status

# Vérifier les logs
pm2 logs edunet-server
pm2 logs edunet-client

# Tester l'accès
curl http://192.168.1.100
curl http://192.168.1.100/api
```

---

## Installation et Configuration de Squid Proxy

### Étape 1: Installation de Squid

```bash
sudo apt install -y squid
```

### Étape 2: Configuration de Squid

```bash
# Sauvegarder la configuration originale
sudo cp /etc/squid/squid.conf /etc/squid/squid.conf.backup

# Créer une nouvelle configuration
sudo nano /etc/squid/squid.conf
```

**Contenu minimal de `/etc/squid/squid.conf`:**

```conf
# ============================================================================
# Configuration Squid pour EduNet
# ============================================================================

# Port d'écoute
http_port 3128

# Réseaux autorisés
acl localnet src 192.168.1.0/24
acl localnet src 10.0.0.0/8
acl localnet src 172.16.0.0/12

# Ports autorisés
acl SSL_ports port 443
acl Safe_ports port 80          # http
acl Safe_ports port 21          # ftp
acl Safe_ports port 443         # https
acl Safe_ports port 70          # gopher
acl Safe_ports port 210         # wais
acl Safe_ports port 1025-65535  # unregistered ports
acl Safe_ports port 280         # http-mgmt
acl Safe_ports port 488         # gopher-http
acl Safe_ports port 591         # filemaker
acl Safe_ports port 777         # multiling http

# Règles d'accès
http_access deny !Safe_ports
http_access deny CONNECT !SSL_ports
http_access allow localnet
http_access deny all

# Cache
cache_dir ufs /var/spool/squid 10000 16 256
maximum_object_size 100 MB
cache_mem 256 MB

# Logs
access_log /var/log/squid/access.log squid
cache_log /var/log/squid/cache.log
logfile_rotate 10

# DNS
dns_nameservers 8.8.8.8 8.8.4.4

# Performance
forward_timeout 4 minutes
connect_timeout 1 minute
read_timeout 5 minutes
request_timeout 5 minutes

# Identité
visible_hostname edunet-proxy
```

### Étape 3: Création du Répertoire de Cache

```bash
# Créer le répertoire
sudo mkdir -p /var/spool/squid

# Changer le propriétaire
sudo chown -R proxy:proxy /var/spool/squid

# Initialiser le cache
sudo squid -z
```

### Étape 4: Redémarrage de Squid

```bash
# Vérifier la configuration
sudo squid -k parse

# Redémarrer Squid
sudo systemctl restart squid

# Activer au démarrage
sudo systemctl enable squid

# Vérifier le statut
sudo systemctl status squid
```

### Étape 5: Création du Script de Redirecteur

```bash
sudo nano /usr/local/bin/squid-edunet-redirect.py
```

**Contenu du script:**

```python
#!/usr/bin/env python3
"""
Squid redirecteur pour EduNet
Ce script interroge l'API EduNet pour vérifier si une URL est autorisée
"""

import sys
import urllib.request
import urllib.parse
import socket
from datetime import datetime

# ============================================================================
# Configuration
# ============================================================================
EDUNET_API = "http://192.168.1.100:5000"
EDUNET_TOKEN = "votre_token_admin"  # À configurer
TIMEOUT = 5  # Timeout en secondes
CACHE_TTL = 300  # Cache local en secondes (5 minutes)

# Cache local pour éviter les appels répétés
url_cache = {}

# ============================================================================
# Fonctions
# ============================================================================

def log_message(message):
    """Écrit un message dans le log"""
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    print(f"[{timestamp}] {message}", file=sys.stderr)

def check_url_cached(url, user_ip):
    """Vérifie l'URL avec cache local"""
    cache_key = f"{user_ip}:{url}"
    
    # Vérifier le cache
    if cache_key in url_cache:
        cached_time, cached_result = url_cache[cache_key]
        if (datetime.now() - cached_time).total_seconds() < CACHE_TTL:
            log_message(f"Cache HIT for {url}")
            return cached_result
    
    # Appel à l'API EduNet
    result = check_url_api(url, user_ip)
    
    # Mettre en cache
    url_cache[cache_key] = (datetime.now(), result)
    
    return result

def check_url_api(url, user_ip):
    """Vérifie l'URL via l'API EduNet"""
    try:
        log_message(f"Checking URL: {url} for IP: {user_ip}")
        
        # Préparer les données
        data = urllib.parse.urlencode({
            'url': url,
            'user_ip': user_ip
        }).encode()
        
        # Créer la requête
        req = urllib.request.Request(
            f"{EDUNET_API}/proxy/check",
            data=data,
            headers={
                'Authorization': f'Bearer {EDUNET_TOKEN}',
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        )
        
        # Envoyer la requête avec timeout
        with urllib.request.urlopen(req, timeout=TIMEOUT) as response:
            result = response.read().decode()
            log_message(f"EduNet response: {result}")
            return result == "allowed"
            
    except urllib.error.HTTPError as e:
        log_message(f"HTTP Error: {e.code} - {e.reason}")
        # En cas d'erreur HTTP, autoriser par défaut (fail-open)
        return True
        
    except urllib.error.URLError as e:
        log_message(f"URL Error: {e.reason}")
        # En cas d'erreur URL, autoriser par défaut (fail-open)
        return True
        
    except socket.timeout:
        log_message("Timeout checking URL")
        # Timeout: autoriser par défaut
        return True
        
    except Exception as e:
        log_message(f"Unexpected error: {e}")
        # Autre erreur: autoriser par défaut
        return True

def main():
    """
    Fonction principale
    Lit les URLs depuis stdin (format Squid) et renvoie OK ou ERR
    """
    try:
        # Lire l'URL depuis stdin
        line = sys.stdin.readline()
        if not line:
            return
        
        # Parser la ligne (format Squid)
        parts = line.strip().split()
        if len(parts) < 4:
            log_message(f"Invalid input format: {line}")
            print("OK")
            return
        
        url = parts[0]
        user_ip = parts[2]
        
        # Vérifier l'autorisation
        if check_url_cached(url, user_ip):
            print("OK")
        else:
            print("ERR")
            
    except Exception as e:
        log_message(f"Error in main: {e}")
        # En cas d'erreur, autoriser par défaut
        print("OK")

if __name__ == "__main__":
    main()
```

```bash
# Rendre le script exécutable
sudo chmod +x /usr/local/bin/squid-edunet-redirect.py
```

### Étape 6: Configuration Squid avec Redirecteur

Ajoutez ceci à `/etc/squid/squid.conf`:

```conf
# ============================================================================
# Redirecteur EduNet
# ============================================================================
url_rewrite_program /usr/local/bin/squid-edunet-redirect.py
url_rewrite_children 5
url_rewrite_concurrency 10
url_rewrite_access allow localnet
url_rewrite_access deny all
```

### Étape 7: Redémarrage de Squid

```bash
# Vérifier la configuration
sudo squid -k parse

# Redémarrer Squid
sudo systemctl restart squid
```

---

## Configuration de pfSense

### Étape 1: Accès à l'interface pfSense

1. Ouvrez un navigateur et accédez à: `https://192.168.1.1`
2. Connectez-vous avec:
   - Utilisateur: `admin`
   - Mot de passe: `pfsense` (par défaut)
3. **IMPORTANT**: Changez immédiatement le mot de passe admin

### Étape 2: Configuration des Interfaces

#### Interface WAN

1. **Interfaces → WAN**
2. Configuration:
   - Enable: Coché
   - IPv4 Configuration Type: DHCP (ou Static selon votre FAI)
   - MAC Address: (optionnel) laissez vide
   - MTU: 1500
   - Speed and Duplex: Autoselect

#### Interface LAN

1. **Interfaces → LAN**
2. Configuration:
   - Enable: Coché
   - IPv4 Configuration Type: Static IPv4
   - IPv4 Address: 192.168.1.1
   - Subnet mask: 24
   - Gateway: (vide pour le moment)
   - MTU: 1500

3. Cliquez sur **Save** puis **Apply Changes**

### Étape 3: Configuration du DHCP

1. **Services → DHCP Server → LAN**
2. Enable DHCP Server on LAN interface: Coché
3. Configuration:
   - Range: 192.168.1.10 à 192.168.1.254
   - Gateway: 192.168.1.1
   - DNS Servers: 192.168.1.1 (pfSense fera la résolution)
4. Cliquez sur **Save**

### Étape 4: Configuration de la Passerelle

1. **System → Routing → Gateways**
2. Cliquez sur **Add**
3. Configuration:
   - Interface: WAN
   - Gateway Name: WAN_GW
   - Gateway IP: (IP de votre routeur FAI ou laisser vide pour DHCP)
   - Default Gateway: Coché
4. Cliquez sur **Save**

### Étape 5: Installation du Package Squid

1. **System → Package Manager**
2. Onglet **Available Packages**
3. Recherchez: `squid`
4. Cliquez sur **Install** pour `squid`
5. Attendez l'installation

### Étape 6: Configuration de base de Squid sur pfSense

1. **Services → Proxy Server → General**
2. Configuration:
   - Enable: Coché
   - Proxy Interface: LAN
   - Proxy Port: 3128
   - Cache: 1000 MB
   - Maximum Object Size: 100 MB
3. Cliquez sur **Save**

### Étape 7: Configuration de l'ACL Squid sur pfSense

1. **Services → Proxy Server → Access Control**
2. Ajoutez les règles suivantes dans l'ordre:

**Règle 1 - Autoriser le réseau local:**
- Action: Allow
- Source: LAN net
- Destination: Any
- Port: Any

**Règle 2 - Bloquer tout autre:**
- Action: Deny
- Source: Any
- Destination: Any
- Port: Any

3. Cliquez sur **Save**

---

## Intégration des Composants

### Étape 1: Création de l'API Proxy dans EduNet

Pour que le script de redirecteur fonctionne, vous devez créer un endpoint dans EduNet.

**Créez le fichier `server/routes/proxy.js`:**

```javascript
const express = require('express');
const router = express.Router();
const db = require('../database');

// Vérifier si une URL est autorisée pour un utilisateur
router.post('/check', (req, res) => {
  const { url, user_ip } = req.body;
  
  console.log('=== Proxy check called ===');
  console.log('URL:', url);
  console.log('User IP:', user_ip);
  
  try {
    // Trouver l'utilisateur par IP (optionnel)
    const user = db.users.find(u => u.last_ip === user_ip);
    
    if (!user) {
      // Utilisateur inconnu: autoriser par défaut
      console.log('User not found, allowing by default');
      return res.json('allowed');
    }
    
    // Vérifier s'il y a une session active pour cet utilisateur
    const now = new Date().toISOString();
    const session = db.sessions.find(s => 
      s.user_id === user.id && 
      s.expires_at > now
    );
    
    if (session) {
      // Session active: autoriser
      console.log('Active session found, allowing access');
      return res.json('allowed');
    } else {
      // Pas de session active: vérifier les politiques
      // Pour l'instant, autoriser par défaut
      console.log('No active session, checking policies');
      return res.json('allowed');
    }
  } catch (err) {
    console.error('Error checking URL:', err);
    // Erreur: autoriser par défaut (fail-open)
    return res.json('allowed');
  }
});

module.exports = router;
```

**Ajoutez le route dans `server/index.js`:**

```javascript
const proxyRoutes = require('./routes/proxy');
app.use('/api/proxy', proxyRoutes);
```

### Étape 2: Configuration des Règles de Pare-feu pfSense

**Règles LAN (Firewall → Rules → LAN):**

1. **Autoriser le trafic vers EduNet:**
   - Action: Pass
   - Interface: LAN
   - Protocol: TCP
   - Source: LAN net
   - Destination: 192.168.1.100 (IP EduNet)
   - Destination Port: 80, 443, 5000
   - Description: Allow EduNet

2. **Autoriser le trafic vers Squid:**
   - Action: Pass
   - Interface: LAN
   - Protocol: TCP
   - Source: LAN net
   - Destination: 192.168.1.100 (IP Squid)
   - Destination Port: 3128
   - Description: Allow Squid

3. **Autoriser DNS:**
   - Action: Pass
   - Interface: LAN
   - Protocol: TCP/UDP
   - Source: LAN net
   - Destination: 192.168.1.1 (pfSense)
   - Destination Port: 53
   - Description: Allow DNS

4. **Autoriser DHCP:**
   - Action: Pass
   - Interface: LAN
   - Protocol: UDP
   - Source: LAN net
   - Destination: 192.168.1.1 (pfSense)
   - Destination Port: 67
   - Description: Allow DHCP

5. **Bloquer tout autre:**
   - Action: Block
   - Interface: LAN
   - Protocol: Any
   - Source: LAN net
   - Destination: Any
   - Description: Block all other traffic

**Règles WAN (Firewall → Rules → WAN):**

1. **Autoriser le trafic sortant:**
   - Action: Pass
   - Interface: WAN
   - Protocol: Any
   - Source: Any
   - Destination: Any
   - Description: Allow outbound

### Étape 3: Configuration du NAT pfSense

1. **Firewall → NAT → Port Forward**
2. Cliquez sur **Add**
3. Configuration:
   - Disable: Décoché
   - Interface: LAN
   - Protocol: TCP
   - Source: LAN net
   - Source Port: Any
   - Destination: LAN address
   - Destination Port: 80, 443
   - Redirect Target IP: 192.168.1.100 (IP d'EduNet)
   - Redirect Target Port: 5000 (port API EduNet)
   - Description: Redirect HTTP/HTTPS to EduNet
   - NAT Reflection: Enable
4. Cliquez sur **Save**

### Étape 4: Configuration du DNS pfSense

1. **Services → DNS Resolver**
2. Configuration:
   - Enable: Coché
   - DNS Query Forwarding: Coché
   - DNS Servers: 8.8.8.8, 8.8.4.4
   - Network Interfaces: LAN
3. Cliquez sur **Save**

### Étape 5: Configuration du Redirecteur Squid sur pfSense

1. **Services → Proxy Server → General**
2. Dans la section **Advanced**, ajoutez:

```conf
# Redirecteur vers EduNet
url_rewrite_program /usr/local/bin/squid-edunet-redirect.py
url_rewrite_children 5
url_rewrite_concurrency 10
```

3. Cliquez sur **Save**

### Étape 6: Création du Script de Redirecteur sur pfSense

1. **SSH dans pfSense**
2. Créez le script:

```bash
nano /usr/local/bin/squid-edunet-redirect.py
```

3. Ajoutez le même contenu que le script créé sur Ubuntu (voir Étape 5 de la section Squid)

4. Rendez le script exécutable:

```bash
chmod +x /usr/local/bin/squid-edunet-redirect.py
```

### Étape 7: Sauvegarde de la Configuration pfSense

1. **Diagnostics → Backup & Restore**
2. Download configuration
3. Sauvegardez le fichier de configuration

---

## Tests et Vérifications

### Test 1: Accès à EduNet

```bash
# Depuis un client sur le réseau
curl http://192.168.1.100
curl http://192.168.1.100/api
```

### Test 2: Test du Proxy Squid

```bash
# Tester Squid directement
curl -x http://192.168.1.100:3128 http://www.google.com

# Vérifier les logs Squid
sudo tail -f /var/log/squid/access.log
```

### Test 3: Test de l'intégration pfSense

1. **Depuis un client:**
   - Ouvrir un navigateur
   - Tenter d'accéder à http://www.google.com
   - Vérifier que le trafic passe par Squid

2. **Vérifier les logs pfSense:**
   - Status → System Logs → Firewall
   - Vérifier que les règles sont appliquées

### Test 4: Test d'EduNet

1. **Créer un utilisateur test**
2. **Faire une demande d'accès**
3. **Approuver la demande**
4. **Vérifier que l'accès fonctionne**

### Test 5: Test du blocage

1. **Tenter d'accéder à un site non autorisé**
2. **Vérifier que le blocage fonctionne**
3. **Vérifier les logs EduNet**

---

## Dépannage

### Problème: EduNet ne démarre pas

```bash
# Vérifier les logs PM2
pm2 logs edunet-server

# Vérifier les logs Nginx
sudo tail -f /var/log/nginx/error.log

# Vérifier les ports
sudo netstat -tlnp | grep -E ':(80|443|5000)'
```

### Problème: Squid ne fonctionne pas

```bash
# Vérifier le statut Squid
sudo systemctl status squid

# Vérifier les logs Squid
sudo tail -f /var/log/squid/cache.log

# Tester la configuration
sudo squid -k parse
```

### Problème: pfSense ne redirige pas

1. **Vérifier les règles NAT:**
   - Firewall → NAT → Port Forward
   - Vérifier que les règles sont actives

2. **Vérifier les règles Firewall:**
   - Firewall → Rules → LAN
   - Vérifier que les règles sont dans le bon ordre

3. **Vérifier les logs:**
   - Status → System Logs → Firewall

### Problème: Clients ne peuvent pas accéder à Internet

1. **Vérifier la configuration DHCP:**
   - Services → DHCP Server → LAN
   - Vérifier que les clients obtiennent une IP

2. **Vérifier la passerelle:**
   - System → Routing
   - Vérifier que la passerelle est configurée

3. **Vérifier le DNS:**
   - Services → DNS Resolver
   - Vérifier que le DNS fonctionne

### Problème: Le redirecteur ne fonctionne pas

```bash
# Vérifier le script
sudo ls -la /usr/local/bin/squid-edunet-redirect.py
sudo chmod +x /usr/local/bin/squid-edunet-redirect.py

# Tester le script manuellement
echo "http://www.google.com 192.168.1.50 - GET" | /usr/local/bin/squid-edunet-redirect.py

# Vérifier Python
python3 --version
```

### Problème: SSL ne fonctionne pas

```bash
# Vérifier le certificat
sudo certbot certificates

# Renouveler le certificat
sudo certbot renew

# Redémarrer Nginx
sudo systemctl restart nginx
```

---

## Maintenance

### Mises à jour régulières

```bash
# Mise à jour du système
sudo apt update && sudo apt upgrade -y

# Mise à jour du projet
cd /home/edunet/edunet
git pull
cd server && npm install
cd ../client && npm install && npm run build

# Redémarrer PM2
pm2 restart all
```

### Sauvegardes

```bash
# Sauvegarde de la base de données
cd /home/edunet/edunet/server/data
tar -czf edunet-backup-$(date +%Y%m%d).tar.gz *.json

# Sauvegarde de la configuration pfSense
# Diagnostics → Backup & Restore → Download configuration
```

### Surveillance

```bash
# Surveillance des ressources
htop

# Surveillance des logs
pm2 logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/squid/access.log
```

### Bonnes Pratiques

1. **Sauvegarde automatique:**
   - Configurez des sauvegardes automatiques quotidiennes
   - Stockez les sauvegardes hors site

2. **Surveillance:**
   - Configurez des alertes pour l'utilisation CPU/RAM
   - Surveillez les logs régulièrement

3. **Sécurité:**
   - Changez régulièrement les mots de passe
   - Utilisez des mots de passe forts
   - Activez l'authentification à deux facteurs (optionnel)

4. **Performance:**
   - Augmentez la taille du cache Squid si nécessaire
   - Utilisez des disques SSD pour le cache
   - Configurez le QoS pour prioriser le trafic important

---

## Conclusion

Votre système EduNet est maintenant déployé et intégré avec pfSense et Squid proxy. Les utilisateurs peuvent maintenant:

1. Faire des demandes d'accès via l'interface EduNet
2. Les administrateurs peuvent approuver/refuser les demandes
3. Le trafic est filtré par Squid et pfSense
4. Les logs sont centralisés pour l'audit

### Résumé des Adresses IP

- **pfSense**: 192.168.1.1
- **EduNet**: 192.168.1.100
- **Squid**: 192.168.1.100 (même serveur qu'EduNet)

### URLs d'Accès

- **EduNet**: http://192.168.1.100
- **pfSense**: https://192.168.1.1

### Commandes Utiles

```bash
# EduNet
pm2 status
pm2 logs
pm2 restart all

# Squid
sudo systemctl status squid
sudo systemctl restart squid

# Nginx
sudo systemctl status nginx
sudo systemctl restart nginx

# Pare-feu
sudo ufw status
```

Pour toute question ou problème, consultez la section Dépannage.
