const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧪 Starting Automated UI Testing Tool...\n');

// Run Playwright tests
try {
  console.log('📋 Running Playwright tests...');
  execSync('npm run test', { 
    stdio: 'inherit',
    cwd: path.join(__dirname, 'client')
  });
  
  console.log('\n✅ Tests completed successfully!');
  
  // Check if there are any test results
  const resultsPath = path.join(__dirname, 'client', 'test-results', 'results.json');
  if (fs.existsSync(resultsPath)) {
    const results = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
    console.log('\n📊 Test Results Summary:');
    console.log(`Total Tests: ${results.stats?.total || 0}`);
    console.log(`Passed: ${results.stats?.passed || 0}`);
    console.log(`Failed: ${results.stats?.failed || 0}`);
    console.log(`Skipped: ${results.stats?.skipped || 0}`);
    
    if (results.stats?.failed > 0) {
      console.log('\n❌ Some tests failed. Please review the errors above.');
      console.log('📁 Open test-results/index.html for detailed report');
      console.log('💡 Run "npm run test:ui" for interactive test debugging');
    } else {
      console.log('\n✅ All tests passed!');
    }
  }
  
} catch (error) {
  console.log('\n❌ Tests failed with errors:');
  console.log(error.message);
  
  console.log('\n🔧 Suggested fixes:');
  console.log('1. Make sure the backend server is running on port 5000');
  console.log('2. Make sure the frontend dev server is running on port 5173');
  console.log('3. Check for console errors in the browser');
  console.log('4. Run "npm run test:ui" to debug tests interactively');
  console.log('5. Open test-results/index.html for detailed error reports');
  
  process.exit(1);
}
