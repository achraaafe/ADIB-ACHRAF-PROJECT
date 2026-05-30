# EDUNET Enterprise Deployment Guide

Complete deployment guide for EDUNET Enterprise platform in production environments.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Docker Deployment](#docker-deployment)
4. [Kubernetes Deployment](#kubernetes-deployment)
5. [Cloud Deployment](#cloud-deployment)
6. [Database Migration](#database-migration)
7. [Monitoring Setup](#monitoring-setup)
8. [Security Configuration](#security-configuration)
9. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### System Requirements

- **Operating System**: Ubuntu 20.04+ or equivalent
- **CPU**: 4 cores minimum (8+ recommended for production)
- **RAM**: 8GB minimum (16GB+ recommended for production)
- **Storage**: 50GB minimum SSD (100GB+ recommended)
- **Network**: 1Gbps connection minimum

### Software Requirements

- Docker 20.10+
- Docker Compose 2.0+
- kubectl 1.25+ (for Kubernetes deployment)
- Helm 3.10+ (optional, for Helm charts)
- Git 2.30+
- Node.js 18+ (for local development)

---

## Environment Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/edunet-enterprise.git
cd edunet-enterprise
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
nano .env
```

**Critical Configuration:**

```env
# Application
NODE_ENV=production
APP_NAME=EDUNET Enterprise
APP_URL=https://edunet.yourdomain.com

# Database
DATABASE_URL=postgresql://edunet:STRONG_PASSWORD@localhost:5432/edunet
DB_PASSWORD=STRONG_PASSWORD_HERE

# Redis
REDIS_URL=redis://:STRONG_PASSWORD@localhost:6379
REDIS_PASSWORD=STRONG_PASSWORD_HERE

# JWT
JWT_SECRET=MINIMUM_32_CHARACTERS_SECRET_HERE

# Email
EMAIL_USER=your-email@domain.com
EMAIL_PASS=your-app-password
ADMIN_EMAIL=admin@yourdomain.com
```

### 3. Generate Secrets

```bash
# Generate JWT secret
openssl rand -base64 32

# Generate database password
openssl rand -base64 24

# Generate Redis password
openssl rand -base64 24
```

---

## Docker Deployment

### Quick Start

```bash
# Build and start all services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f
```

### Production Deployment

#### 1. Build Images

```bash
# Build backend
docker-compose build backend

# Build frontend
docker-compose build frontend
```

#### 2. Start Services

```bash
# Start all services
docker-compose up -d

# Start specific services
docker-compose up -d postgres redis backend frontend nginx
```

#### 3. Initialize Database

```bash
# Run database migrations
docker-compose exec backend npm run migrate

# Seed initial data
docker-compose exec backend npm run seed
```

#### 4. Verify Deployment

```bash
# Health check
curl http://localhost/health

# Check backend
curl http://localhost:5000/health

# Check frontend
curl http://localhost:5173
```

### Docker Compose Production Tips

```bash
# Use production configuration
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Scale services
docker-compose up -d --scale backend=3 --scale frontend=2

# Update services without downtime
docker-compose up -d --no-deps backend

# View resource usage
docker stats
```

---

## Kubernetes Deployment

### Prerequisites

```bash
# Install kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

# Install Helm (optional)
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
```

### 1. Create Namespace

```bash
kubectl create namespace edunet-enterprise
```

### 2. Create Secrets

```bash
# Create secret from environment file
kubectl create secret generic edunet-secrets \
  --from-literal=DATABASE_URL="postgresql://edunet:PASSWORD@postgres:5432/edunet" \
  --from-literal=REDIS_URL="redis://:PASSWORD@redis:6379" \
  --from-literal=JWT_SECRET="YOUR_SECRET_HERE" \
  --from-literal=EMAIL_USER="your-email@domain.com" \
  --from-literal=EMAIL_PASS="your-password" \
  -n edunet-enterprise
```

### 3. Deploy PostgreSQL

```bash
kubectl apply -f k8s/postgres.yaml -n edunet-enterprise

# Wait for PostgreSQL to be ready
kubectl wait --for=condition=ready pod -l app=postgres -n edunet-enterprise --timeout=300s
```

### 4. Deploy Redis

```bash
kubectl apply -f k8s/redis.yaml -n edunet-enterprise

# Wait for Redis to be ready
kubectl wait --for=condition=ready pod -l app=redis -n edunet-enterprise --timeout=300s
```

### 5. Deploy Application

```bash
kubectl apply -f k8s/deployment.yaml -n edunet-enterprise

# Wait for deployments to be ready
kubectl wait --for=condition=available deployment/edunet-backend -n edunet-enterprise --timeout=300s
kubectl wait --for=condition=available deployment/edunet-frontend -n edunet-enterprise --timeout=300s
```

### 6. Verify Deployment

```bash
# Check pods
kubectl get pods -n edunet-enterprise

# Check services
kubectl get svc -n edunet-enterprise

# Check logs
kubectl logs -f deployment/edunet-backend -n edunet-enterprise
```

### 7. Configure Ingress

```bash
# Install NGINX Ingress Controller (if not installed)
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.1/deploy/static/provider/cloud/deploy.yaml

# Install Cert-Manager for SSL
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml

# Apply ingress
kubectl apply -f k8s/ingress.yaml -n edunet-enterprise
```

### Kubernetes Operations

```bash
# Scale deployment
kubectl scale deployment edunet-backend --replicas=5 -n edunet-enterprise

# Update deployment
kubectl set image deployment/edunet-backend \
  backend=ghcr.io/your-org/edunet-enterprise:latest-backend \
  -n edunet-enterprise

# Rollback deployment
kubectl rollout undo deployment/edunet-backend -n edunet-enterprise

# View resource usage
kubectl top pods -n edunet-enterprise
```

---

## Cloud Deployment

### AWS Deployment

#### 1. Create EKS Cluster

```bash
# Install eksctl
curl --silent --location "https://github.com/weaveworks/eksctl/releases/latest/download/eksctl_$(uname -s)_amd64.tar.gz" | tar xz -C /tmp
sudo mv /tmp/eksctl /usr/local/bin

# Create cluster
eksctl create cluster \
  --name edunet-enterprise \
  --region us-east-1 \
  --node-type t3.large \
  --nodes 3 \
  --nodes-min 2 \
  --nodes-max 5
```

#### 2. Configure RDS PostgreSQL

```bash
# Create RDS instance via AWS Console or CLI
aws rds create-db-instance \
  --db-instance-identifier edunet-postgres \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --master-username edunet \
  --master-user-password YOUR_PASSWORD \
  --allocated-storage 20
```

#### 3. Configure ElastiCache Redis

```bash
# Create Redis cluster via AWS Console or CLI
aws elasticache create-cache-cluster \
  --cache-cluster-id edunet-redis \
  --cache-node-type cache.t3.medium \
  --engine redis \
  --num-cache-nodes 1 \
  --cache-node-type cache.t3.medium
```

#### 4. Deploy Application

```bash
# Update secrets with AWS endpoints
kubectl create secret generic edunet-secrets \
  --from-literal=DATABASE_URL="postgresql://edunet:PASSWORD@YOUR_RDS_ENDPOINT:5432/edunet" \
  --from-literal=REDIS_URL="redis://:PASSWORD@YOUR_ELASTICACHE_ENDPOINT:6379" \
  -n edunet-enterprise

# Apply manifests
kubectl apply -f k8s/ -n edunet-enterprise
```

### Azure Deployment

#### 1. Create AKS Cluster

```bash
# Install Azure CLI
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

# Login to Azure
az login

# Create resource group
az group create --name edunet-rg --location eastus

# Create AKS cluster
az aks create \
  --resource-group edunet-rg \
  --name edunet-aks \
  --node-count 3 \
  --node-vm-size Standard_DS3_v2 \
  --enable-addons monitoring \
  --generate-ssh-keys
```

#### 2. Configure Azure Database for PostgreSQL

```bash
# Create PostgreSQL server
az postgres server create \
  --name edunet-postgres \
  --resource-group edunet-rg \
  --location eastus \
  --admin-user edunet \
  --admin-password YOUR_PASSWORD \
  --sku-name B_Gen5_1
```

#### 3. Configure Azure Cache for Redis

```bash
# Create Redis cache
az redis create \
  --name edunet-redis \
  --resource-group edunet-rg \
  --location eastus \
  --sku Basic \
  --vm-size c0 \
  --enable-non-ssl-port false
```

### Google Cloud Deployment

#### 1. Create GKE Cluster

```bash
# Install gcloud CLI
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
gcloud init

# Create cluster
gcloud container clusters create edunet-gke \
  --zone us-central1-a \
  --machine-type e2-medium \
  --num-nodes 3 \
  --enable-autoscaling \
  --min-nodes 2 \
  --max-nodes 5
```

#### 2. Configure Cloud SQL PostgreSQL

```bash
# Create Cloud SQL instance
gcloud sql instances create edunet-postgres \
  --tier db-custom-2-3840 \
  --database-version POSTGRES_15 \
  --region us-central1
```

#### 3. Configure Memorystore Redis

```bash
# Create Redis instance
gcloud redis instances create edunet-redis \
  --region us-central1 \
  --tier STANDARD \
  --memory-size-gb 1
```

---

## Database Migration

### Running Migrations

```bash
# Docker
docker-compose exec backend npm run migrate

# Kubernetes
kubectl exec -it deployment/edunet-backend -n edunet-enterprise -- npm run migrate
```

### Seeding Initial Data

```bash
# Docker
docker-compose exec backend npm run seed

# Kubernetes
kubectl exec -it deployment/edunet-backend -n edunet-enterprise -- npm run seed
```

### Backup Database

```bash
# PostgreSQL backup
docker-compose exec postgres pg_dump -U edunet edunet > backup.sql

# Kubernetes backup
kubectl exec -it postgres-0 -n edunet-enterprise -- pg_dump -U edunet edunet > backup.sql
```

### Restore Database

```bash
# PostgreSQL restore
docker-compose exec -T postgres psql -U edunet edunet < backup.sql

# Kubernetes restore
kubectl exec -i postgres-0 -n edunet-enterprise -- psql -U edunet edunet < backup.sql
```

---

## Monitoring Setup

### Prometheus Configuration

```bash
# Access Prometheus
http://localhost:9090

# Configure targets
# Edit monitoring/prometheus.yml
# Add your application endpoints
```

### Grafana Configuration

```bash
# Access Grafana
http://localhost:3000

# Default credentials
# Username: admin
# Password: admin (change on first login)

# Add Prometheus datasource
# Settings > Data Sources > Add > Prometheus
# URL: http://prometheus:9090
```

### Custom Dashboards

```bash
# Import pre-configured dashboards
# Navigate to Dashboards > Import
# Upload dashboard JSON files from monitoring/grafana/dashboards/
```

---

## Security Configuration

### SSL/TLS Configuration

#### Docker Deployment

```bash
# Generate self-signed certificate
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout nginx/ssl/key.pem \
  -out nginx/ssl/cert.pem

# Or use Let's Encrypt
certbot certonly --standalone -d edunet.yourdomain.com
```

#### Kubernetes Deployment

```bash
# Install Cert-Manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml

# Create ClusterIssuer
cat <<EOF | kubectl apply -f -
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: your-email@domain.com
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
    - http01:
        ingress:
          class: nginx
EOF
```

### Firewall Configuration

```bash
# Allow HTTP
ufw allow 80/tcp

# Allow HTTPS
ufw allow 443/tcp

# Allow SSH
ufw allow 22/tcp

# Enable firewall
ufw enable
```

### Rate Limiting

```bash
# Configure rate limiting in nginx
# Edit nginx/nginx.conf
# Adjust rate_limit parameters
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed

```bash
# Check PostgreSQL status
docker-compose ps postgres

# Check PostgreSQL logs
docker-compose logs postgres

# Test connection
docker-compose exec backend npm run test:db
```

#### 2. Redis Connection Failed

```bash
# Check Redis status
docker-compose ps redis

# Check Redis logs
docker-compose logs redis

# Test connection
docker-compose exec redis redis-cli ping
```

#### 3. Application Not Starting

```bash
# Check application logs
docker-compose logs backend
docker-compose logs frontend

# Check environment variables
docker-compose config

# Restart services
docker-compose restart
```

#### 4. High Memory Usage

```bash
# Check resource usage
docker stats

# Adjust memory limits in docker-compose.yml
# Update services.resources.limits.memory
```

#### 5. High CPU Usage

```bash
# Check CPU usage
docker stats

# Scale services
docker-compose up -d --scale backend=3
```

### Health Checks

```bash
# Application health
curl http://localhost/health

# Database health
docker-compose exec postgres pg_isready

# Redis health
docker-compose exec redis redis-cli ping
```

### Logs

```bash
# Application logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Database logs
docker-compose logs -f postgres

# Redis logs
docker-compose logs -f redis

# Nginx logs
docker-compose logs -f nginx
```

---

## Support

For additional support, contact:
- Email: support@edunet-enterprise.com
- Documentation: https://docs.edunet-enterprise.com
- Community: https://community.edunet-enterprise.com
