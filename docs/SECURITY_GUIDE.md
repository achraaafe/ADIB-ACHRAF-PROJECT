# EDUNET Enterprise Security Guide

Comprehensive security best practices for EDUNET Enterprise platform deployment.

---

## Table of Contents

1. [Security Overview](#security-overview)
2. [Authentication & Authorization](#authentication--authorization)
3. [Data Protection](#data-protection)
4. [Network Security](#network-security)
5. [Application Security](#application-security)
6. [Infrastructure Security](#infrastructure-security)
7. [Compliance](#compliance)
8. [Incident Response](#incident-response)

---

## Security Overview

### Security Principles

- **Defense in Depth**: Multiple layers of security controls
- **Least Privilege**: Minimum necessary access permissions
- **Zero Trust**: Verify every request regardless of source
- **Encryption**: Encrypt data at rest and in transit
- **Auditability**: Log all security-relevant events

### Threat Model

- **External Threats**: Malicious actors, automated attacks
- **Internal Threats**: Compromised accounts, insider threats
- **Supply Chain**: Third-party vulnerabilities
- **Compliance**: Regulatory requirements

---

## Authentication & Authorization

### Password Security

#### Password Requirements

- Minimum 12 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character
- No common passwords
- No personal information

#### Password Hashing

```typescript
// Use bcrypt with appropriate cost factor
const saltRounds = 12;
const hashedPassword = await bcrypt.hash(password, saltRounds);
```

#### Password Policy

```env
# Environment configuration
PASSWORD_MIN_LENGTH=12
PASSWORD_MAX_AGE_DAYS=90
PASSWORD_HISTORY_COUNT=5
FAILED_ATTEMPT_THRESHOLD=5
ACCOUNT_LOCKOUT_DURATION=30
```

### Multi-Factor Authentication (MFA)

#### TOTP-Based MFA

```typescript
// Generate TOTP secret
const secret = speakeasy.generateSecret({
  name: 'EDUNET Enterprise',
  issuer: 'EDUNET'
});

// Generate QR code
const qrCode = qrcode.toDataURL(secret.otpauth_url);
```

#### SMS-Based MFA

```typescript
// Send SMS verification code
await twilioClient.messages.create({
  body: `Your verification code is: ${code}`,
  from: process.env.TWILIO_PHONE_NUMBER,
  to: user.phone
});
```

#### Email-Based MFA

```typescript
// Send email verification code
await transporter.sendMail({
  from: process.env.EMAIL_FROM,
  to: user.email,
  subject: 'Verification Code',
  text: `Your verification code is: ${code}`
});
```

### OAuth2/OIDC Integration

#### Google OAuth2

```typescript
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL
}, (accessToken, refreshToken, profile, done) => {
  // Handle user authentication
}));
```

#### Microsoft OAuth2

```typescript
passport.use(new MicrosoftStrategy({
  clientID: process.env.MICROSOFT_CLIENT_ID,
  clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
  callbackURL: process.env.MICROSOFT_CALLBACK_URL
}, (accessToken, refreshToken, profile, done) => {
  // Handle user authentication
}));
```

### Role-Based Access Control (RBAC)

#### Permission Structure

```typescript
interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
}

interface Role {
  id: string;
  name: string;
  permissions: Permission[];
}

interface UserRole {
  userId: string;
  roleId: string;
  assignedAt: Date;
}
```

#### Permission Check Middleware

```typescript
export function requirePermission(resource: string, action: string) {
  return async (req, res, next) => {
    const user = req.user;
    const hasPermission = await checkPermission(user.id, resource, action);
    
    if (!hasPermission) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    next();
  };
}
```

### Session Management

#### Session Configuration

```typescript
// Redis-based session storage
const sessionConfig = {
  store: new RedisStore({ client: redisClient }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    sameSite: 'strict'
  }
};
```

#### Session Expiration

```typescript
// Implement session timeout
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

app.use((req, res, next) => {
  if (req.session && req.session.lastActivity) {
    const inactiveTime = Date.now() - req.session.lastActivity;
    if (inactiveTime > SESSION_TIMEOUT) {
      req.session.destroy();
      return res.redirect('/login');
    }
  }
  req.session.lastActivity = Date.now();
  next();
});
```

---

## Data Protection

### Encryption at Rest

#### Database Encryption

```sql
-- Enable PostgreSQL encryption
-- Use Transparent Data Encryption (TDE)
-- or encrypt sensitive columns with pgcrypto

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Encrypt sensitive data
INSERT INTO users (email, encrypted_data)
VALUES (
  'user@example.com',
  pgp_sym_encrypt('sensitive_data', 'encryption_key')
);

-- Decrypt data
SELECT pgp_sym_decrypt(encrypted_data::bytea, 'encryption_key')
FROM users;
```

#### File Encryption

```typescript
import crypto from 'crypto';

const algorithm = 'aes-256-gcm';
const key = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');

function encrypt(text: string): { encrypted: string, iv: string, authTag: string } {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return { encrypted, iv: iv.toString('hex'), authTag: authTag.toString('hex') };
}

function decrypt(encrypted: string, iv: string, authTag: string): string {
  const decipher = crypto.createDecipheriv(
    algorithm,
    key,
    Buffer.from(iv, 'hex')
  );
  
  decipher.setAuthTag(Buffer.from(authTag, 'hex'));
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}
```

### Encryption in Transit

#### TLS Configuration

```nginx
# Nginx TLS configuration
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256';
ssl_prefer_server_ciphers on;
ssl_session_cache shared:SSL:10m;
ssl_session_timeout 10m;

# HSTS
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

#### Certificate Management

```bash
# Generate self-signed certificate (development)
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout key.pem \
  -out cert.pem

# Use Let's Encrypt (production)
certbot certonly --standalone -d edunet.yourdomain.com
```

### Data Masking

#### PII Masking

```typescript
function maskEmail(email: string): string {
  const [username, domain] = email.split('@');
  const maskedUsername = username.substring(0, 2) + '***';
  return `${maskedUsername}@${domain}`;
}

function maskPhone(phone: string): string {
  return phone.substring(0, 3) + '***' + phone.substring(phone.length - 2);
}

function maskCreditCard(card: string): string {
  return '****-****-****-' + card.substring(card.length - 4);
}
```

---

## Network Security

### Firewall Configuration

#### UFW Configuration

```bash
# Default deny incoming
ufw default deny incoming

# Allow outgoing
ufw default allow outgoing

# Allow SSH
ufw allow 22/tcp

# Allow HTTP
ufw allow 80/tcp

# Allow HTTPS
ufw allow 443/tcp

# Enable firewall
ufw enable
```

#### iptables Configuration

```bash
# Allow established connections
iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT

# Allow SSH
iptables -A INPUT -p tcp --dport 22 -m conntrack --ctstate NEW -j ACCEPT

# Allow HTTP/HTTPS
iptables -A INPUT -p tcp --dport 80 -m conntrack --ctstate NEW -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -m conntrack --ctstate NEW -j ACCEPT

# Drop everything else
iptables -A INPUT -j DROP
```

### Rate Limiting

#### Nginx Rate Limiting

```nginx
# Define rate limit zone
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=general:10m rate=30r/s;

# Apply rate limiting
location /api/ {
    limit_req zone=api burst=20 nodelay;
}

location / {
    limit_req zone=general burst=50 nodelay;
}
```

#### Application Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  message: 'Too many requests from this IP'
});

app.use('/api/', apiLimiter);
```

### DDoS Protection

#### Cloudflare Integration

```typescript
// Verify Cloudflare requests
app.use((req, res, next) => {
  const cfConnectingIp = req.headers['cf-connecting-ip'];
  if (cfConnectingIp) {
    req.ip = cfConnectingIp;
  }
  next();
});
```

#### Request Validation

```typescript
// Validate request size
app.use(express.json({ limit: '10mb' }));

// Validate request headers
app.use((req, res, next) => {
  const userAgent = req.headers['user-agent'];
  if (!userAgent) {
    return res.status(400).json({ error: 'User-Agent header required' });
  }
  next();
});
```

---

## Application Security

### Input Validation

#### Joi Validation

```typescript
import Joi from 'joi';

const userSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(12).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/).required()
});

app.post('/api/users', async (req, res) => {
  const { error, value } = userSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  // Process validated data
});
```

### SQL Injection Prevention

#### Parameterized Queries

```typescript
// Use parameterized queries
const query = 'SELECT * FROM users WHERE email = $1';
const result = await pool.query(query, [email]);

// Never use string concatenation
// BAD: const query = `SELECT * FROM users WHERE email = '${email}'`;
```

### XSS Prevention

#### Input Sanitization

```typescript
import DOMPurify from 'dompurify';

function sanitizeInput(input: string): string {
  return DOMPurify.sanitize(input);
}

app.post('/api/content', (req, res) => {
  const sanitizedContent = sanitizeInput(req.body.content);
  // Store sanitized content
});
```

#### Content Security Policy

```typescript
import helmet from 'helmet';

app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", "data:", "https:"],
    connectSrc: ["'self'", "https://api.edunet-enterprise.com"]
  }
}));
```

### CSRF Protection

#### Token-Based CSRF Protection

```typescript
import csrf from 'csurf';

const csrfProtection = csrf({ cookie: true });

app.use(csrfProtection);

app.get('/api/csrf-token', csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

app.post('/api/data', csrfProtection, (req, res) => {
  // Process request
});
```

---

## Infrastructure Security

### Container Security

#### Docker Security

```dockerfile
# Use non-root user
RUN addgroup -g 1001 -S edunet && \
    adduser -S edunet -u 1001
USER edunet

# Use minimal base image
FROM node:18-alpine

# Scan for vulnerabilities
docker scan edunet-backend:latest
```

#### Kubernetes Security

```yaml
# Security context
securityContext:
  runAsNonRoot: true
  runAsUser: 1001
  fsGroup: 1001
  capabilities:
    drop:
      - ALL
```

### Secret Management

#### Kubernetes Secrets

```bash
# Create secret from file
kubectl create secret generic edunet-secrets \
  --from-file=database-password=secrets/db-password.txt \
  -n edunet-enterprise

# Create secret from literal
kubectl create secret generic edunet-secrets \
  --from-literal=database-password=your-password \
  -n edunet-enterprise
```

#### Environment Variables

```bash
# Never commit secrets to git
# Add to .gitignore
.env
*.key
*.pem
secrets/
```

### Network Policies

#### Kubernetes Network Policies

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: edunet-network-policy
  namespace: edunet-enterprise
spec:
  podSelector:
    matchLabels:
      app: edunet-backend
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: edunet-frontend
    ports:
    - protocol: TCP
      port: 5000
  egress:
  - to:
    - podSelector:
        matchLabels:
          app: postgres
    ports:
    - protocol: TCP
      port: 5432
```

---

## Compliance

### GDPR Compliance

#### Data Subject Rights

```typescript
// Right to access
app.get('/api/users/:id/data', async (req, res) => {
  const userData = await getUserData(req.params.id);
  res.json(userData);
});

// Right to deletion
app.delete('/api/users/:id', async (req, res) => {
  await deleteUser(req.params.id);
  res.status(204).send();
});

// Right to data portability
app.get('/api/users/:id/export', async (req, res) => {
  const userData = await getUserData(req.params.id);
  res.attachment('user-data.json');
  res.json(userData);
});
```

#### Consent Management

```typescript
interface Consent {
  userId: string;
  consentType: 'marketing' | 'analytics' | 'essential';
  granted: boolean;
  timestamp: Date;
}

function recordConsent(userId: string, consentType: string, granted: boolean) {
  const consent: Consent = {
    userId,
    consentType,
    granted,
    timestamp: new Date()
  };
  // Store consent record
}
```

### Data Retention

#### Retention Policy

```typescript
const RETENTION_POLICIES = {
  auditLogs: 2555, // 7 years
  userActivity: 365, // 1 year
  accessRequests: 90, // 90 days
  sessions: 30 // 30 days
};

async function applyRetentionPolicy() {
  const now = new Date();
  
  // Delete old audit logs
  await deleteOldAuditLogs(
    new Date(now.getTime() - RETENTION_POLICIES.auditLogs * 24 * 60 * 60 * 1000)
  );
  
  // Delete old user activity
  await deleteOldUserActivity(
    new Date(now.getTime() - RETENTION_POLICIES.userActivity * 24 * 60 * 60 * 1000)
  );
}
```

### Audit Logging

#### Immutable Audit Logs

```typescript
async function logAuditEvent(event: AuditEvent) {
  const auditLog = {
    id: uuidv4(),
    tenantId: event.tenantId,
    userId: event.userId,
    action: event.action,
    resourceType: event.resourceType,
    resourceId: event.resourceId,
    oldValues: event.oldValues,
    newValues: event.newValues,
    ipAddress: event.ipAddress,
    userAgent: event.userAgent,
    timestamp: new Date(),
    // Add digital signature for immutability
    signature: generateSignature(event)
  };
  
  await insertAuditLog(auditLog);
}
```

---

## Incident Response

### Incident Response Plan

#### 1. Detection

```typescript
// Monitor for suspicious activity
function detectSuspiciousActivity() {
  // Check for multiple failed login attempts
  // Check for unusual access patterns
  // Check for data exfiltration attempts
}
```

#### 2. Containment

```typescript
// Lock affected accounts
async function lockAccount(userId: string) {
  await updateUser(userId, { status: 'locked' });
  
  // Invalidate all sessions
  await invalidateUserSessions(userId);
  
  // Notify security team
  await notifySecurityTeam({
    type: 'account_locked',
    userId,
    timestamp: new Date()
  });
}
```

#### 3. Eradication

```typescript
// Remove malicious content
async function removeMaliciousContent(contentId: string) {
  await deleteContent(contentId);
  
  // Scan for other compromised content
  await scanForCompromisedContent();
}
```

#### 4. Recovery

```typescript
// Restore from backup
async function restoreFromBackup(backupId: string) {
  await restoreDatabase(backupId);
  
  // Verify integrity
  await verifySystemIntegrity();
}
```

#### 5. Lessons Learned

```typescript
// Document incident
async function documentIncident(incident: Incident) {
  await createIncidentReport(incident);
  
  // Update security policies
  await updateSecurityPolicies(incident.recommendations);
}
```

### Security Monitoring

#### Real-time Alerts

```typescript
// Configure security alerts
function configureSecurityAlerts() {
  // Alert on multiple failed logins
  alertOnMultipleFailedLogins(5, 5); // 5 failures in 5 minutes
  
  // Alert on unusual access patterns
  alertOnUnusualAccessPatterns();
  
  // Alert on data exfiltration attempts
  alertOnDataExfiltrationAttempts();
}
```

---

## Best Practices Summary

### Do's

- Use strong, unique passwords
- Enable multi-factor authentication
- Encrypt sensitive data at rest and in transit
- Implement rate limiting
- Log all security-relevant events
- Regularly update dependencies
- Conduct security audits
- Use parameterized queries
- Validate all input
- Implement least privilege access

### Don'ts

- Never hardcode secrets
- Never commit sensitive data to git
- Never use default credentials
- Never disable security features
- Never ignore security warnings
- Never use weak encryption
- Never trust client-side input
- Never expose debug information
- Never use deprecated protocols
- Never skip security testing

---

## Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [CWE/SANS Top 25](https://cwe.mitre.org/top25/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [GDPR Official Text](https://gdpr-info.eu/)
- [PCI DSS Requirements](https://www.pcisecuritystandards.org/)

---

For security-related questions or concerns, contact: security@edunet-enterprise.com
