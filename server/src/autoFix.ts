import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

interface AutoFixResult {
  issue: string;
  fixed: boolean;
  action: string;
  details: string;
}

const autoFixResults: AutoFixResult[] = [];

// Common error patterns and their fixes
const errorFixes: Record<string, () => Promise<AutoFixResult>> = {
  // Port already in use
  'EADDRINUSE': async () => {
    try {
      console.log('🔧 Fixing EADDRINUSE error...');
      execSync('netstat -ano | findstr :5000', { encoding: 'utf8' });
      const output = execSync('netstat -ano | findstr :5000', { encoding: 'utf8' });
      const lines = output.split('\n').filter(line => line.includes('LISTENING'));
      
      for (const line of lines) {
        const match = line.match(/\s+(\d+)$/);
        if (match) {
          const pid = match[1];
          execSync(`taskkill /F /PID ${pid}`, { encoding: 'utf8' });
          console.log(`✅ Killed process ${pid} using port 5000`);
        }
      }
      
      return {
        issue: 'EADDRINUSE',
        fixed: true,
        action: 'Killed process using port 5000',
        details: 'Port 5000 is now available'
      };
    } catch (error) {
      return {
        issue: 'EADDRINUSE',
        fixed: false,
        action: 'Failed to kill process',
        details: String(error)
      };
    }
  },

  // Database connection error
  'database connection': async () => {
    return {
      issue: 'database connection',
      fixed: false,
      action: 'Database connection requires manual setup',
      details: 'Skipping database in development mode'
    };
  },

  // Redis connection error
  'redis connection': async () => {
    return {
      issue: 'redis connection',
      fixed: false,
      action: 'Redis connection requires manual setup',
      details: 'Skipping Redis in development mode'
    };
  },

  // Missing uploads directory
  'uploads directory': async () => {
    try {
      const uploadsDir = path.join(__dirname, '../../uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
        console.log('✅ Created uploads directory');
      }
      
      return {
        issue: 'uploads directory',
        fixed: true,
        action: 'Created uploads directory',
        details: 'Uploads directory is now available'
      };
    } catch (error) {
      return {
        issue: 'uploads directory',
        fixed: false,
        action: 'Failed to create uploads directory',
        details: String(error)
      };
    }
  },

  // Missing env file
  'env file': async () => {
    try {
      const envPath = path.join(__dirname, '../../.env');
      if (!fs.existsSync(envPath)) {
        const defaultEnv = `
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://localhost:5432/edunet
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-here
`;
        fs.writeFileSync(envPath, defaultEnv.trim());
        console.log('✅ Created .env file');
      }
      
      return {
        issue: 'env file',
        fixed: true,
        action: 'Created .env file',
        details: '.env file is now available'
      };
    } catch (error) {
      return {
        issue: 'env file',
        fixed: false,
        action: 'Failed to create .env file',
        details: String(error)
      };
    }
  },

  // API endpoint not found
  'route not found': async () => {
    return {
      issue: 'route not found',
      fixed: false,
      action: 'Route not found requires manual investigation',
      details: 'Check if the route is properly registered in the server'
    };
  },

  // Authentication error
  'authentication': async () => {
    return {
      issue: 'authentication',
      fixed: false,
      action: 'Authentication requires manual setup',
      details: 'Check JWT configuration and user credentials'
    };
  }
};

export async function autoFixErrors(errorLogs: any[]): Promise<AutoFixResult[]> {
  console.log('🔧 Starting automatic error correction...\n');
  
  const results: AutoFixResult[] = [];
  
  for (const errorLog of errorLogs) {
    const errorMessage = errorLog.error.toLowerCase();
    
    // Check for known error patterns
    for (const [pattern, fixFunction] of Object.entries(errorFixes)) {
      if (errorMessage.includes(pattern)) {
        console.log(`🔍 Detected issue: ${pattern}`);
        const result = await fixFunction();
        results.push(result);
        autoFixResults.push(result);
        console.log(`${result.fixed ? '✅' : '❌'} ${result.action}\n`);
      }
    }
  }
  
  // Apply preventive fixes
  console.log('🔍 Applying preventive fixes...');
  
  // Ensure uploads directory exists
  const uploadsFix = await errorFixes['uploads directory']();
  results.push(uploadsFix);
  
  // Ensure .env file exists
  const envFix = await errorFixes['env file']();
  results.push(envFix);
  
  return results;
}

export function getAutoFixResults(): AutoFixResult[] {
  return autoFixResults;
}

export function clearAutoFixResults(): void {
  autoFixResults.length = 0;
}
