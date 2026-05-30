# EDUNET Enterprise API Documentation

Complete API documentation for EDUNET Enterprise platform.

---

## Base URL

```
Production: https://api.edunet-enterprise.com
Staging: https://api-staging.edunet-enterprise.com
Development: http://localhost:5000
```

---

## Authentication

### JWT Authentication

All API endpoints require authentication using JWT tokens.

#### Request Headers

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

#### Obtain Token

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "secure_password"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "username": "admin",
      "email": "admin@edunet.com",
      "role": "admin",
      "tenantId": "uuid"
    }
  }
}
```

---

## API Endpoints

### Authentication

#### Register User

```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePassword123!",
  "fullName": "John Doe",
  "tenantId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

#### Login

```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "SecurePassword123!"
}
```

#### Logout

```http
POST /api/auth/logout
```

#### Verify Token

```http
GET /api/auth/verify
```

#### Setup MFA

```http
POST /api/auth/mfa/setup
```

**Response:**
```json
{
  "success": true,
  "data": {
    "secret": "JBSWY3DPEHPK3PXP",
    "qrCode": "data:image/png;base64,..."
  }
}
```

#### Verify MFA

```http
POST /api/auth/mfa/verify
```

**Request Body:**
```json
{
  "token": "123456"
}
```

---

### Tenants

#### Get All Tenants

```http
GET /api/tenants
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `search`: Search term

**Response:**
```json
{
  "success": true,
  "data": {
    "tenants": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

#### Create Tenant

```http
POST /api/tenants
```

**Request Body:**
```json
{
  "name": "Organization Name",
  "slug": "org-name",
  "domain": "org.example.com",
  "subscriptionTier": "enterprise",
  "maxUsers": 1000,
  "maxSites": 10
}
```

#### Get Tenant

```http
GET /api/tenants/:id
```

#### Update Tenant

```http
PUT /api/tenants/:id
```

**Request Body:**
```json
{
  "name": "Updated Organization Name",
  "subscriptionTier": "premium"
}
```

#### Delete Tenant

```http
DELETE /api/tenants/:id
```

---

### Users

#### Get All Users

```http
GET /api/users
```

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `search`: Search term
- `role`: Filter by role
- `status`: Filter by status

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "uuid",
        "username": "john_doe",
        "email": "john@example.com",
        "fullName": "John Doe",
        "role": "user",
        "status": "active",
        "tenantId": "uuid",
        "siteId": "uuid",
        "departmentId": "uuid",
        "lastLoginAt": "2024-01-15T10:30:00Z",
        "mfaEnabled": true
      }
    ],
    "pagination": {...}
  }
}
```

#### Create User

```http
POST /api/users
```

**Request Body:**
```json
{
  "username": "jane_doe",
  "email": "jane@example.com",
  "password": "SecurePassword123!",
  "fullName": "Jane Doe",
  "role": "user",
  "tenantId": "uuid",
  "siteId": "uuid",
  "departmentId": "uuid"
}
```

#### Get User

```http
GET /api/users/:id
```

#### Update User

```http
PUT /api/users/:id
```

**Request Body:**
```json
{
  "fullName": "Jane Smith",
  "email": "jane.smith@example.com",
  "status": "active"
}
```

#### Delete User

```http
DELETE /api/users/:id
```

#### Assign Role

```http
POST /api/users/:id/roles
```

**Request Body:**
```json
{
  "roleId": "uuid"
}
```

---

### Policies

#### Get All Policies

```http
GET /api/policies
```

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `search`: Search term
- `mode`: Filter by mode (whitelist, blacklist, restricted, full)
- `isActive`: Filter by active status

**Response:**
```json
{
  "success": true,
  "data": {
    "policies": [
      {
        "id": "uuid",
        "tenantId": "uuid",
        "name": "Student Policy",
        "description": "Policy for students",
        "mode": "whitelist",
        "whitelistUrls": ["example.com", "google.com"],
        "blacklistUrls": [],
        "categories": ["education", "research"],
        "bandwidthLimitMbps": 100,
        "timeRestrictions": {
          "startTime": "08:00",
          "endTime": "18:00",
          "days": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
        },
        "isActive": true,
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-15T00:00:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Create Policy

```http
POST /api/policies
```

**Request Body:**
```json
{
  "name": "New Policy",
  "description": "Policy description",
  "mode": "whitelist",
  "whitelistUrls": ["example.com", "google.com"],
  "blacklistUrls": ["facebook.com", "twitter.com"],
  "categories": ["education", "research"],
  "bandwidthLimitMbps": 100,
  "timeRestrictions": {
    "startTime": "08:00",
    "endTime": "18:00",
    "days": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
  },
  "isActive": true
}
```

#### Get Policy

```http
GET /api/policies/:id
```

#### Update Policy

```http
PUT /api/policies/:id
```

#### Delete Policy

```http
DELETE /api/policies/:id
```

#### Duplicate Policy

```http
POST /api/policies/:id/duplicate
```

**Request Body:**
```json
{
  "name": "Copied Policy"
}
```

#### Get Policy Templates

```http
GET /api/policies/templates
```

---

### Access Requests

#### Get All Requests

```http
GET /api/requests
```

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `status`: Filter by status (pending, approved, rejected)
- `userId`: Filter by user ID
- `siteId`: Filter by site ID

**Response:**
```json
{
  "success": true,
  "data": {
    "requests": [
      {
        "id": "uuid",
        "tenantId": "uuid",
        "userId": "uuid",
        "siteId": "uuid",
        "websiteUrl": "https://example.com",
        "reason": "Need access for research",
        "durationMinutes": 30,
        "status": "pending",
        "priority": "normal",
        "createdAt": "2024-01-15T10:00:00Z",
        "updatedAt": "2024-01-15T10:00:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Create Request

```http
POST /api/requests
```

**Request Body:**
```json
{
  "websiteUrl": "https://example.com",
  "reason": "Need access for research",
  "durationMinutes": 30,
  "priority": "normal"
}
```

#### Get My Requests

```http
GET /api/requests/my
```

#### Get Active Requests

```http
GET /api/requests/active
```

#### Get Request

```http
GET /api/requests/:id
```

#### Approve Request

```http
POST /api/requests/:id/approve
```

**Request Body:**
```json
{
  "approvedDurationMinutes": 60,
  "comment": "Approved for research purposes"
}
```

#### Reject Request

```http
POST /api/requests/:id/reject
```

**Request Body:**
```json
{
  "reason": "Website not allowed by policy"
}
```

---

### Sessions

#### Get All Sessions

```http
GET /api/sessions
```

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `status`: Filter by status (active, expired, terminated)
- `userId`: Filter by user ID

**Response:**
```json
{
  "success": true,
  "data": {
    "sessions": [
      {
        "id": "uuid",
        "requestId": "uuid",
        "userId": "uuid",
        "siteId": "uuid",
        "policyId": "uuid",
        "startedAt": "2024-01-15T10:00:00Z",
        "expiresAt": "2024-01-15T11:00:00Z",
        "endedAt": null,
        "bytesDownloaded": 1024000,
        "bytesUploaded": 512000,
        "ipAddress": "192.168.1.100",
        "status": "active"
      }
    ],
    "pagination": {...}
  }
}
```

#### Get Active Sessions

```http
GET /api/sessions/active
```

#### Terminate Session

```http
POST /api/sessions/:id/terminate
```

**Request Body:**
```json
{
  "reason": "Policy violation"
}
```

#### Terminate All User Sessions

```http
POST /api/sessions/terminate-all
```

**Request Body:**
```json
{
  "userId": "uuid",
  "reason": "Account locked"
}
```

---

### Classes

#### Get All Classes

```http
GET /api/classes
```

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `search`: Search term
- `siteId`: Filter by site ID
- `departmentId`: Filter by department ID

**Response:**
```json
{
  "success": true,
  "data": {
    "classes": [
      {
        "id": "uuid",
        "tenantId": "uuid",
        "siteId": "uuid",
        "departmentId": "uuid",
        "name": "Class 10A",
        "code": "10A",
        "grade": "10",
        "room": "Room 101",
        "policyId": "uuid",
        "teacherId": "uuid",
        "capacity": 30,
        "schedule": {
          "Monday": ["08:00-09:00", "10:00-11:00"],
          "Tuesday": ["09:00-10:00"]
        },
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Create Class

```http
POST /api/classes
```

**Request Body:**
```json
{
  "name": "Class 10A",
  "code": "10A",
  "grade": "10",
  "room": "Room 101",
  "policyId": "uuid",
  "teacherId": "uuid",
  "capacity": 30,
  "schedule": {
    "Monday": ["08:00-09:00", "10:00-11:00"],
    "Tuesday": ["09:00-10:00"]
  }
}
```

#### Get Class

```http
GET /api/classes/:id
```

#### Update Class

```http
PUT /api/classes/:id
```

#### Delete Class

```http
DELETE /api/classes/:id
```

#### Enroll Student

```http
POST /api/classes/:id/enroll
```

**Request Body:**
```json
{
  "userId": "uuid"
}
```

#### Remove Student

```http
DELETE /api/classes/:id/enroll/:userId
```

---

### Sites

#### Get All Sites

```http
GET /api/sites
```

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `tenantId`: Filter by tenant ID
- `parentSiteId`: Filter by parent site

**Response:**
```json
{
  "success": true,
  "data": {
    "sites": [
      {
        "id": "uuid",
        "tenantId": "uuid",
        "parentSiteId": null,
        "name": "Main Campus",
        "code": "MAIN",
        "address": "123 Main Street",
        "city": "New York",
        "country": "USA",
        "timezone": "America/New_York",
        "networkConfig": {
          "subnet": "192.168.1.0/24",
          "gateway": "192.168.1.1",
          "dns": ["8.8.8.8", "8.8.4.4"]
        },
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Create Site

```http
POST /api/sites
```

**Request Body:**
```json
{
  "name": "Branch Office",
  "code": "BRANCH",
  "address": "456 Branch Road",
  "city": "Los Angeles",
  "country": "USA",
  "timezone": "America/Los_Angeles",
  "networkConfig": {
    "subnet": "192.168.2.0/24",
    "gateway": "192.168.2.1",
    "dns": ["8.8.8.8", "8.8.4.4"]
  }
}
```

#### Get Site

```http
GET /api/sites/:id
```

#### Update Site

```http
PUT /api/sites/:id
```

#### Delete Site

```http
DELETE /api/sites/:id
```

---

### Departments

#### Get All Departments

```http
GET /api/departments
```

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `tenantId`: Filter by tenant ID
- `siteId`: Filter by site ID
- `parentDepartmentId`: Filter by parent department

**Response:**
```json
{
  "success": true,
  "data": {
    "departments": [
      {
        "id": "uuid",
        "tenantId": "uuid",
        "siteId": "uuid",
        "name": "Science Department",
        "code": "SCI",
        "parentDepartmentId": null,
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Create Department

```http
POST /api/departments
```

**Request Body:**
```json
{
  "name": "Mathematics Department",
  "code": "MATH",
  "siteId": "uuid",
  "parentDepartmentId": null
}
```

#### Get Department

```http
GET /api/departments/:id
```

#### Update Department

```http
PUT /api/departments/:id
```

#### Delete Department

```http
DELETE /api/departments/:id
```

---

### Network Devices

#### Get All Devices

```http
GET /api/network/devices
```

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `type`: Filter by device type (pfSense, MikroTik, Squid)
- `siteId`: Filter by site ID
- `status`: Filter by status (online, offline)

**Response:**
```json
{
  "success": true,
  "data": {
    "devices": [
      {
        "id": "uuid",
        "tenantId": "uuid",
        "siteId": "uuid",
        "name": "Main Firewall",
        "type": "pfSense",
        "ipAddress": "192.168.1.1",
        "port": 443,
        "config": {
          "apiVersion": "2.0",
          "syncInterval": 60
        },
        "status": "online",
        "lastSyncedAt": "2024-01-15T10:00:00Z",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Create Device

```http
POST /api/network/devices
```

**Request Body:**
```json
{
  "name": "Backup Firewall",
  "type": "pfSense",
  "ipAddress": "192.168.1.2",
  "port": 443,
  "apiKey": "encrypted_api_key",
  "config": {
    "apiVersion": "2.0",
    "syncInterval": 60
  }
}
```

#### Get Device

```http
GET /api/network/devices/:id
```

#### Update Device

```http
PUT /api/network/devices/:id
```

#### Delete Device

```http
DELETE /api/network/devices/:id
```

#### Sync Device

```http
POST /api/network/devices/:id/sync
```

#### Get Device Status

```http
GET /api/network/devices/:id/status
```

---

### Analytics

#### Get Overview

```http
GET /api/analytics/overview
```

**Query Parameters:**
- `startDate`: Start date (ISO 8601)
- `endDate`: End date (ISO 8601)
- `siteId`: Filter by site ID

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 1000,
    "activeUsers": 750,
    "totalRequests": 5000,
    "approvedRequests": 4500,
    "rejectedRequests": 500,
    "activeSessions": 200,
    "totalBandwidthUsed": 1024000000,
    "topWebsites": [
      {"url": "google.com", "requests": 1000},
      {"url": "youtube.com", "requests": 800}
    ]
  }
}
```

#### Get Traffic Analytics

```http
GET /api/analytics/traffic
```

**Query Parameters:**
- `startDate`: Start date
- `endDate`: End date
- `siteId`: Filter by site ID
- `granularity`: Data granularity (hour, day, week, month)

#### Get Usage Analytics

```http
GET /api/analytics/usage
```

#### Get Request Analytics

```http
GET /api/analytics/requests
```

#### Get Session Analytics

```http
GET /api/analytics/sessions
```

#### Export Analytics

```http
GET /api/analytics/export
```

**Query Parameters:**
- `format`: Export format (csv, json, pdf)
- `startDate`: Start date
- `endDate`: End date

---

### Audit Logs

#### Get Audit Logs

```http
GET /api/audit
```

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `userId`: Filter by user ID
- `action`: Filter by action
- `resourceType`: Filter by resource type
- `startDate`: Start date
- `endDate`: End date

**Response:**
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "uuid",
        "tenantId": "uuid",
        "userId": "uuid",
        "action": "user.created",
        "resourceType": "users",
        "resourceId": "uuid",
        "oldValues": null,
        "newValues": {...},
        "ipAddress": "192.168.1.100",
        "userAgent": "Mozilla/5.0...",
        "createdAt": "2024-01-15T10:00:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Export Audit Logs

```http
GET /api/audit/export
```

**Query Parameters:**
- `format`: Export format (csv, json)
- `startDate`: Start date
- `endDate`: End date

#### Get Audit Stats

```http
GET /api/audit/stats
```

---

### Webhooks

#### Get All Webhooks

```http
GET /api/webhooks
```

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page

**Response:**
```json
{
  "success": true,
  "data": {
    "webhooks": [
      {
        "id": "uuid",
        "tenantId": "uuid",
        "name": "Slack Notifications",
        "url": "https://hooks.slack.com/...",
        "events": ["request.approved", "request.rejected"],
        "secret": "webhook_secret",
        "isActive": true,
        "lastTriggeredAt": "2024-01-15T10:00:00Z",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Create Webhook

```http
POST /api/webhooks
```

**Request Body:**
```json
{
  "name": "Email Notifications",
  "url": "https://api.example.com/webhook",
  "events": ["request.approved", "request.rejected", "session.terminated"],
  "secret": "webhook_secret"
}
```

#### Get Webhook

```http
GET /api/webhooks/:id
```

#### Update Webhook

```http
PUT /api/webhooks/:id
```

#### Delete Webhook

```http
DELETE /api/webhooks/:id
```

#### Test Webhook

```http
POST /api/webhooks/:id/test
```

---

## Error Responses

All error responses follow this format:

```json
{
  "error": true,
  "message": "Error description",
  "statusCode": 400,
  "timestamp": "2024-01-15T10:00:00Z",
  "path": "/api/users"
}
```

### Common Error Codes

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `429` - Too Many Requests
- `500` - Internal Server Error
- `503` - Service Unavailable

---

## Rate Limiting

API requests are rate limited:

- **General API**: 100 requests per 15 minutes
- **Authentication API**: 5 requests per 15 minutes
- **Webhook API**: 30 requests per minute

Rate limit headers are included in responses:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642248000
```

---

## WebSocket API

### Connection

```
wss://api.edunet-enterprise.com/socket.io
```

### Events

#### Client to Server

- `authenticate`: Authenticate connection
- `subscribe:tenant`: Subscribe to tenant updates
- `subscribe:user`: Subscribe to user updates

#### Server to Client

- `notification`: Receive notification
- `request:approved`: Request approved notification
- `request:rejected`: Request rejected notification
- `session:expired`: Session expired notification
- `policy:updated`: Policy updated notification
- `user:updated`: User updated notification

---

## SDKs

### JavaScript/TypeScript

```typescript
import { EDUNETClient } from '@edunet/sdk';

const client = new EDUNETClient({
  baseUrl: 'https://api.edunet-enterprise.com',
  apiKey: 'your-api-key'
});

// Get users
const users = await client.users.getAll();

// Create request
const request = await client.requests.create({
  websiteUrl: 'https://example.com',
  reason: 'Research',
  durationMinutes: 30
});
```

### Python

```python
from edunet import EDUNETClient

client = EDUNETClient(
    base_url='https://api.edunet-enterprise.com',
    api_key='your-api-key'
)

# Get users
users = client.users.get_all()

# Create request
request = client.requests.create(
    website_url='https://example.com',
    reason='Research',
    duration_minutes=30
)
```

---

## Support

For API support, contact:
- Email: api-support@edunet-enterprise.com
- Documentation: https://docs.edunet-enterprise.com/api
- Status Page: https://status.edunet-enterprise.com
