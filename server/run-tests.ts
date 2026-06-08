import { runTests } from './tests/api.test';
import { getErrorLogs } from './src/middleware/errorMonitor';
import { autoFixErrors } from './src/autoFix';

async function main() {
  console.log('🚀 Starting Automated Testing System...\n');

  // Run API tests
  console.log('📡 Testing API Endpoints...');
  try {
    await runTests();
  } catch (error) {
    console.log('⚠️  API tests completed with issues');
  }

  // Check error logs
  console.log('\n📊 Checking Error Logs...');
  try {
    const errors = getErrorLogs();
    console.log(`Total errors logged: ${errors.length}`);
    
    if (errors.length > 0) {
      console.log('\n❌ Recent Errors:');
      errors.slice(-5).forEach((error, index) => {
        console.log(`${index + 1}. ${error.endpoint} (${error.method}) - ${error.error}`);
      });
      
      // Apply automatic fixes
      console.log('\n🔧 Applying Automatic Fixes...');
      const fixResults = await autoFixErrors(errors);
      
      console.log('\n📋 Fix Results:');
      fixResults.forEach((result, index) => {
        console.log(`${index + 1}. ${result.fixed ? '✅' : '❌'} ${result.action}`);
        if (!result.fixed) {
          console.log(`   Details: ${result.details}`);
        }
      });
      
      const fixedCount = fixResults.filter(r => r.fixed).length;
      console.log(`\n📊 Fixed ${fixedCount}/${fixResults.length} issues`);
      
      if (fixedCount > 0) {
        console.log('\n💡 Some issues were automatically fixed. Restart the server to apply changes.');
      } else {
        console.log('\n⚠️  No automatic fixes available. Manual intervention required.');
      }
    } else {
      console.log('✅ No errors detected');
    }
  } catch (error) {
    console.log('⚠️  Could not retrieve error logs');
  }

  console.log('\n✅ Automated Testing System completed');
  console.log('💡 Run this script regularly to monitor and fix system health');
}

main().catch(error => {
  console.error('❌ Testing system failed:', error);
  process.exit(1);
});
