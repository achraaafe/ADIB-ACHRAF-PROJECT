# EDUNET Enterprise Network Integration Guide

Complete guide for integrating EDUNET Enterprise with network devices and infrastructure.

---

## Table of Contents

1. [Supported Platforms](#supported-platforms)
2. [pfSense Integration](#pfsense-integration)
3. [MikroTik Integration](#mikrotik-integration)
4. [Squid Proxy Integration](#squid-proxy-integration)
5. [Captive Portal Integration](#captive-portal-integration)
6. [Custom API Integration](#custom-api-integration)
7. [Testing & Validation](#testing--validation)
8. [Troubleshooting](#troubleshooting)

---

## Supported Platforms

### Firewall & Routing
- **pfSense**: Enterprise firewall and routing platform
- **MikroTik RouterOS**: Professional router and wireless solutions
- **Cisco IOS**: Enterprise networking equipment
- **Juniper JunOS**: Service provider networking

### Proxy & Filtering
- **Squid**: Advanced proxy server
- **SquidGuard**: URL filtering and access control
- **DansGuardian**: Content filtering

### Authentication
- **RADIUS**: Network authentication protocol
- **LDAP**: Directory service authentication
- **Active Directory**: Microsoft directory service

---

## pfSense Integration

### Prerequisites

- pfSense 2.5+ installed
- Admin access to pfSense
- API access enabled
- EDUNET Enterprise server accessible

### Configuration

#### 1. Enable pfSense API

```bash
# SSH to pfSense
ssh admin@pfsense-ip

# Install pfSense REST API package
pkg install pfSense-pkg-RESTAPI

# Configure API
# Navigate to System > API
# Enable REST API
# Create API key
```

#### 2. Configure EDUNET Integration

```typescript
// server/src/integrations/pfsense.ts
import axios from 'axios';

class PfSenseIntegration {
  private baseUrl: string;
  private apiKey: string;
  private apiSecret: string;

  constructor(config: PfSenseConfig) {
    this.baseUrl = config.url;
    this.apiKey = config.apiKey;
    this.apiSecret = config.apiSecret;
  }

  async addFirewallRule(rule: FirewallRule): Promise<void> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/api/firewall/rule`,
        rule,
        {
          auth: {
            username: this.apiKey,
            password: this.apiSecret
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Failed to add firewall rule:', error);
      throw error;
    }
  }

  async removeFirewallRule(ruleId: string): Promise<void> {
    await axios.delete(
      `${this.baseUrl}/api/firewall/rule/${ruleId}`,
      {
        auth: {
          username: this.apiKey,
          password: this.apiSecret
        }
      }
    );
  }

  async getActiveSessions(): Promise<Session[]> {
    const response = await axios.get(
      `${this.baseUrl}/api/firewall/states`,
      {
        auth: {
          username: this.apiKey,
          password: this.apiSecret
        }
      }
    );
    return response.data;
  }

  async applyPolicy(policy: NetworkPolicy): Promise<void> {
    // Convert EDUNET policy to pfSense rules
    const rules = this.convertPolicyToRules(policy);
    
    // Remove existing rules
    await this.clearExistingRules(policy.userId);
    
    // Add new rules
    for (const rule of rules) {
      await this.addFirewallRule(rule);
    }
    
    // Apply changes
    await this.applyConfig();
  }

  private convertPolicyToRules(policy: NetworkPolicy): FirewallRule[] {
    const rules: FirewallRule[] = [];
    
    // Whitelist rules
    if (policy.mode === 'whitelist') {
      for (const url of policy.whitelistUrls) {
        rules.push({
          action: 'pass',
          direction: 'in',
          protocol: 'tcp',
          source: policy.userIp,
          destination: url,
          description: `EDUNET whitelist: ${url}`
        });
      }
      
      // Block all other traffic
      rules.push({
        action: 'block',
        direction: 'in',
        protocol: 'any',
        source: policy.userIp,
        destination: 'any',
        description: 'EDUNET default block'
      });
    }
    
    // Blacklist rules
    if (policy.mode === 'blacklist') {
      // Allow all traffic by default
      rules.push({
        action: 'pass',
        direction: 'in',
        protocol: 'any',
        source: policy.userIp,
        destination: 'any',
        description: 'EDUNET default pass'
      });
      
      // Block specific URLs
      for (const url of policy.blacklistUrls) {
        rules.push({
          action: 'block',
          direction: 'in',
          protocol: 'tcp',
          source: policy.userIp,
          destination: url,
          description: `EDUNET blacklist: ${url}`
        });
      }
    }
    
    return rules;
  }

  private async clearExistingRules(userId: string): Promise<void> {
    const sessions = await this.getActiveSessions();
    const userRules = sessions.filter(s => s.description.includes(`EDUNET: ${userId}`));
    
    for (const rule of userRules) {
      await this.removeFirewallRule(rule.id);
    }
  }

  private async applyConfig(): Promise<void> {
    await axios.post(
      `${this.baseUrl}/api/firewall/apply`,
      {},
      {
        auth: {
          username: this.apiKey,
          password: this.apiSecret
        }
      }
    );
  }
}
```

#### 3. Register pfSense Device

```typescript
// Add network device to EDUNET
await createNetworkDevice({
  tenantId: tenant.id,
  siteId: site.id,
  name: 'Main Firewall',
  type: 'pfSense',
  ipAddress: '192.168.1.1',
  apiKey: encryptedApiKey,
  config: {
    apiVersion: '2.0',
    syncInterval: 60
  }
});
```

---

## MikroTik Integration

### Prerequisites

- MikroTik RouterOS 6.40+ installed
- API access enabled
- EDUNET Enterprise server accessible

### Configuration

#### 1. Enable MikroTik API

```bash
# SSH to MikroTik
ssh admin@mikrotik-ip

# Enable API
/ip service set api enabled=yes port=8728

# Set API credentials
/user add name=edunet-api password=secure-password group=full
```

#### 2. Configure EDUNET Integration

```typescript
// server/src/integrations/mikrotik.ts
import { RouterOSAPI } from 'routeros-api';

class MikroTikIntegration {
  private api: RouterOSAPI;

  constructor(config: MikroTikConfig) {
    this.api = new RouterOSAPI({
      host: config.host,
      user: config.username,
      password: config.password,
      port: config.port || 8728
    });
  }

  async connect(): Promise<void> {
    await this.api.connect();
  }

  async addFirewallRule(rule: FirewallRule): Promise<void> {
    await this.api.write('/ip/firewall/filter/add', rule);
  }

  async removeFirewallRule(ruleId: string): Promise<void> {
    await this.api.write('/ip/firewall/filter/remove', { '.id': ruleId });
  }

  async getActiveConnections(): Promise<Connection[]> {
    const connections = await this.api.write('/ip/firewall/connections/print');
    return connections;
  }

  async applyPolicy(policy: NetworkPolicy): Promise<void> {
    const rules = this.convertPolicyToRules(policy);
    
    // Remove existing rules
    await this.clearExistingRules(policy.userId);
    
    // Add new rules
    for (const rule of rules) {
      await this.addFirewallRule(rule);
    }
  }

  private convertPolicyToRules(policy: NetworkPolicy): any[] {
    const rules: any[] = [];
    
    if (policy.mode === 'whitelist') {
      // Whitelist implementation
      for (const url of policy.whitelistUrls) {
        rules.push({
          chain: 'forward',
          srcAddress: policy.userIp,
          dstAddress: url,
          action: 'accept',
          comment: `EDUNET whitelist: ${url}`
        });
      }
      
      // Block all other
      rules.push({
        chain: 'forward',
        srcAddress: policy.userIp,
        action: 'drop',
        comment: 'EDUNET default block'
      });
    }
    
    if (policy.mode === 'blacklist') {
      // Allow all
      rules.push({
        chain: 'forward',
        srcAddress: policy.userIp,
        action: 'accept',
        comment: 'EDUNET default pass'
      });
      
      // Block specific
      for (const url of policy.blacklistUrls) {
        rules.push({
          chain: 'forward',
          srcAddress: policy.userIp,
          dstAddress: url,
          action: 'drop',
          comment: `EDUNET blacklist: ${url}`
        });
      }
    }
    
    return rules;
  }

  async disconnect(): Promise<void> {
    await this.api.close();
  }
}
```

---

## Squid Proxy Integration

### Prerequisites

- Squid 4+ installed
- EDUNET Enterprise server accessible
- Squid configured for external ACLs

### Configuration

#### 1. Configure Squid for External ACLs

```bash
# Edit squid.conf
nano /etc/squid/squid.conf

# Add external ACL configuration
external_acl_type edunet_acl ttl=300 negative_ttl=60 \
  %LOGIN /usr/local/bin/edunet-acl-helper

# Apply ACL
acl edunet_users external edunet_acl
http_access allow edunet_users
```

#### 2. Create ACL Helper Script

```bash
#!/usr/bin/bash
# /usr/local/bin/edunet-acl-helper

USER=$1
URL=$2

# Query EDUNET API
RESPONSE=$(curl -s "http://edunet-server:5000/api/network/acl?user=$USER&url=$URL")

if [ "$RESPONSE" = "OK" ]; then
  echo "OK"
else
  echo "ERR"
fi
```

#### 3. Configure EDUNET Integration

```typescript
// server/src/integrations/squid.ts
class SquidIntegration {
  private squidUrl: string;
  private apiKey: string;

  constructor(config: SquidConfig) {
    this.squidUrl = config.url;
    this.apiKey = config.apiKey;
  }

  async checkAccess(userId: string, url: string): Promise<boolean> {
    const response = await axios.get(
      `${this.squidUrl}/api/acl`,
      {
        params: { user: userId, url },
        headers: { 'X-API-Key': this.apiKey }
      }
    );
    return response.data.allowed;
  }

  async updateAclFile(policy: NetworkPolicy): Promise<void> {
    const aclContent = this.generateAclContent(policy);
    
    await axios.post(
      `${this.squidUrl}/api/acl/update`,
      { content: aclContent },
      {
        headers: { 'X-API-Key': this.apiKey }
      }
    );
  }

  async reloadSquid(): Promise<void> {
    await axios.post(
      `${this.squidUrl}/api/reload`,
      {},
      {
        headers: { 'X-API-Key': this.apiKey }
      }
    );
  }

  private generateAclContent(policy: NetworkPolicy): string {
    let content = `# EDUNET ACL for user ${policy.userId}\n`;
    
    if (policy.mode === 'whitelist') {
      content += '# Whitelist mode\n';
      for (const url of policy.whitelistUrls) {
        content += `acl whitelist dstdomain ${url}\n`;
      }
      content += 'http_access allow whitelist\n';
      content += 'http_access deny all\n';
    }
    
    if (policy.mode === 'blacklist') {
      content += '# Blacklist mode\n';
      content += 'http_access allow all\n';
      for (const url of policy.blacklistUrls) {
        content += `acl blacklist dstdomain ${url}\n`;
      }
      content += 'http_access deny blacklist\n';
    }
    
    return content;
  }
}
```

---

## Captive Portal Integration

### Prerequisites

- Captive portal system installed
- RADIUS authentication configured
- EDUNET Enterprise server accessible

### Configuration

#### 1. Configure RADIUS Server

```bash
# Install FreeRADIUS
apt-get install freeradius

# Configure clients
nano /etc/freeradius/3.0/clients.conf

client edunet_portal {
  ipaddr = edunet-server-ip
  secret = shared-secret
  shortname = edunet
}
```

#### 2. Configure EDUNET RADIUS Integration

```typescript
// server/src/integrations/radius.ts
import { Client } from 'radius';

class RadiusIntegration {
  private client: Client;
  private secret: string;

  constructor(config: RadiusConfig) {
    this.client = new Client({
      host: config.host,
      port: config.port || 1812
    });
    this.secret = config.secret;
  }

  async authenticate(username: string, password: string): Promise<boolean> {
    const packet = this.client.AccessRequest();
    
    packet.addAttribute('User-Name', username);
    packet.addAttribute('User-Password', password);
    
    const response = await this.client.send(packet, this.secret);
    
    return response.code === 'Access-Accept';
  }

  async authorizeUser(userId: string, sessionId: string): Promise<void> {
    const packet = this.client.CoARequest();
    
    packet.addAttribute('User-Name', userId);
    packet.addAttribute('Session-Timeout', '3600');
    
    await this.client.send(packet, this.secret);
  }

  async revokeAccess(userId: string, sessionId: string): Promise<void> {
    const packet = this.client.CoARequest();
    
    packet.addAttribute('User-Name', userId);
    packet.addAttribute('Session-Timeout', '0');
    
    await this.client.send(packet, this.secret);
  }
}
```

---

## Custom API Integration

### Integration Template

```typescript
// server/src/integrations/custom.ts
interface CustomIntegrationConfig {
  name: string;
  baseUrl: string;
  apiKey: string;
  endpoints: {
    addRule: string;
    removeRule: string;
    getRules: string;
    applyConfig: string;
  };
}

class CustomIntegration {
  private config: CustomIntegrationConfig;

  constructor(config: CustomIntegrationConfig) {
    this.config = config;
  }

  async addRule(rule: any): Promise<void> {
    await axios.post(
      `${this.config.baseUrl}${this.config.endpoints.addRule}`,
      rule,
      {
        headers: { 'X-API-Key': this.config.apiKey }
      }
    );
  }

  async removeRule(ruleId: string): Promise<void> {
    await axios.delete(
      `${this.config.baseUrl}${this.config.endpoints.removeRule}/${ruleId}`,
      {
        headers: { 'X-API-Key': this.config.apiKey }
      }
    );
  }

  async getRules(): Promise<any[]> {
    const response = await axios.get(
      `${this.config.baseUrl}${this.config.endpoints.getRules}`,
      {
        headers: { 'X-API-Key': this.config.apiKey }
      }
    );
    return response.data;
  }

  async applyConfig(): Promise<void> {
    await axios.post(
      `${this.config.baseUrl}${this.config.endpoints.applyConfig}`,
      {},
      {
        headers: { 'X-API-Key': this.config.apiKey }
      }
    );
  }

  async applyPolicy(policy: NetworkPolicy): Promise<void> {
    const rules = this.convertPolicyToRules(policy);
    
    // Clear existing rules
    const existingRules = await this.getRules();
    for (const rule of existingRules) {
      await this.removeRule(rule.id);
    }
    
    // Add new rules
    for (const rule of rules) {
      await this.addRule(rule);
    }
    
    // Apply configuration
    await this.applyConfig();
  }

  private convertPolicyToRules(policy: NetworkPolicy): any[] {
    // Implement custom rule conversion logic
    return [];
  }
}
```

---

## Testing & Validation

### Integration Testing

```typescript
// tests/integration/network.test.ts
describe('Network Integration', () => {
  let pfSense: PfSenseIntegration;
  let mikroTik: MikroTikIntegration;

  beforeAll(async () => {
    pfSense = new PfSenseIntegration({
      url: process.env.PFSENSE_URL,
      apiKey: process.env.PFSENSE_API_KEY,
      apiSecret: process.env.PFSENSE_API_SECRET
    });

    mikroTik = new MikroTikIntegration({
      host: process.env.MIKROTIK_HOST,
      username: process.env.MIKROTIK_USERNAME,
      password: process.env.MIKROTIK_PASSWORD
    });
  });

  test('pfSense should add firewall rule', async () => {
    const rule: FirewallRule = {
      action: 'pass',
      direction: 'in',
      protocol: 'tcp',
      source: '192.168.1.100',
      destination: 'example.com',
      description: 'Test rule'
    };

    await pfSense.addFirewallRule(rule);
    // Verify rule was added
  });

  test('MikroTik should apply policy', async () => {
    const policy: NetworkPolicy = {
      userId: 'test-user',
      mode: 'whitelist',
      whitelistUrls: ['example.com'],
      blacklistUrls: [],
      userIp: '192.168.1.100'
    };

    await mikroTik.applyPolicy(policy);
    // Verify policy was applied
  });
});
```

### Connectivity Testing

```bash
# Test pfSense connectivity
curl -X GET https://pfsense-ip/api/system/status \
  -u api_key:api_secret

# Test MikroTik connectivity
telnet mikrotik-ip 8728

# Test Squid connectivity
curl -X GET http://squid-ip:3128/squid-internal-mgr/
```

---

## Troubleshooting

### Common Issues

#### 1. Connection Refused

**Problem**: Cannot connect to network device

**Solution**:
```bash
# Check network connectivity
ping device-ip

# Check firewall rules
iptables -L -n

# Check device status
ssh admin@device-ip
```

#### 2. Authentication Failed

**Problem**: API authentication failing

**Solution**:
```bash
# Verify API credentials
# Regenerate API key if necessary
# Check API access logs
```

#### 3. Policy Not Applied

**Problem**: Policy not syncing to device

**Solution**:
```bash
# Check device logs
# Verify policy format
# Manually apply configuration
# Check for syntax errors
```

#### 4. High Latency

**Problem**: Slow response from network device

**Solution**:
```bash
# Check network bandwidth
# Optimize API calls
# Implement caching
# Use batch operations
```

### Debug Mode

```typescript
// Enable debug logging
const integration = new PfSenseIntegration({
  url: config.url,
  apiKey: config.apiKey,
  apiSecret: config.apiSecret,
  debug: true
});
```

### Health Checks

```typescript
async function checkDeviceHealth(deviceId: string): Promise<HealthStatus> {
  const device = await getNetworkDevice(deviceId);
  
  try {
    const integration = getIntegration(device.type);
    await integration.connect();
    
    return {
      status: 'healthy',
      timestamp: new Date(),
      details: {}
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      timestamp: new Date(),
      details: { error: error.message }
    };
  }
}
```

---

## Best Practices

1. **Security**
   - Always use HTTPS for API calls
   - Encrypt API keys at rest
   - Rotate API keys regularly
   - Use least privilege access

2. **Performance**
   - Implement caching for frequently accessed data
   - Use batch operations when possible
   - Monitor API rate limits
   - Optimize network calls

3. **Reliability**
   - Implement retry logic
   - Use circuit breakers
   - Monitor device health
   - Implement failover mechanisms

4. **Monitoring**
   - Log all API calls
   - Track sync status
   - Monitor device performance
   - Set up alerts for failures

---

## Support

For integration support, contact:
- Email: integration@edunet-enterprise.com
- Documentation: https://docs.edunet-enterprise.com/integration
- Community: https://community.edunet-enterprise.com
