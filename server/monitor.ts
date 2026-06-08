import { getErrorLogs } from './src/middleware/errorMonitor';
import { autoFixErrors } from './src/autoFix';
import { runTests } from './tests/api.test';

const MONITOR_INTERVAL = 30000; // 30 seconds

async function monitorSystem() {
  console.log('🔍 Starting continuous system monitoring...\n');
  
  setInterval(async () => {
    console.log('\n' + '='.repeat(50));
    console.log(`🔍 System Check - ${new Date().toLocaleString()}`);
    console.log('='.repeat(50));
    
    // Check error logs
    const errors = getErrorLogs();
    console.log(`📊 Errors logged: ${errors.length}`);
    
    if (errors.length > 0) {
      console.log('\n❌ Recent errors detected:');
      errors.slice(-3).forEach((error, index) => {
        console.log(`  ${index + 1}. ${error.endpoint} - ${error.error}`);
      });
      
      // Apply automatic fixes
      console.log('\n🔧 Applying automatic fixes...');
      const fixResults = await autoFixErrors(errors);
      
      const fixedCount = fixResults.filter(r => r.fixed).length;
      console.log(`✅ Fixed ${fixedCount}/${fixResults.length} issues`);
      
      if (fixedCount > 0) {
        console.log('💡 Some issues were fixed automatically');
      }
    } else {
      console.log('✅ No errors detected');
    }
    
    // Run quick API health check
    console.log('\n📡 Quick API health check...');
    try {
      const response = await fetch('http://localhost:5000/health');
      if (response.ok) {
        console.log('✅ Server is healthy');
      } else {
        console.log('❌ Server health check failed');
      }
    } catch (error) {
      console.log('❌ Server is not responding');
      
      // Try to fix common server issues
      console.log('🔧 Attempting to fix server issues...');
      const fixResults = await autoFixErrors([{ error: 'EADDRINUSE', endpoint: '/health', method: 'GET' }]);
      
      if (fixResults.some(r => r.fixed)) {
        console.log('✅ Applied fixes, server should restart automatically');
      }
    }
    
    console.log('='.repeat(50));
  }, MONITOR_INTERVAL);
}

// Start monitoring
monitorSystem().catch(error => {
  console.error('❌ Monitoring system failed:', error);
  process.exit(1);
});

console.log('💡 Monitoring is running. Press Ctrl+C to stop.');
