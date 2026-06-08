const BASE_URL = 'http://localhost:5000';

// Simple test runner without Jest
async function runTests() {
  console.log('🧪 Running API Tests...\n');
  
  let passed = 0;
  let failed = 0;

  const test = async (name: string, fn: () => Promise<void>) => {
    try {
      await fn();
      console.log(`✅ ${name}`);
      passed++;
    } catch (error) {
      console.log(`❌ ${name}:`, error);
      failed++;
    }
  };

  // Health Check
  await test('Health check', async () => {
    const response = await fetch(`${BASE_URL}/health`);
    if (!response.ok) throw new Error('Health check failed');
    const data = await response.json();
    if (data.status !== 'healthy') throw new Error('Health status not healthy');
  });

  // Chat API
  await test('Get chat messages', async () => {
    const response = await fetch(`${BASE_URL}/api/chat/global`);
    if (!response.ok) throw new Error('Failed to get chat messages');
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Chat messages is not an array');
  });

  // Users API
  await test('Get users list', async () => {
    const response = await fetch(`${BASE_URL}/api/users`);
    if (!response.ok) throw new Error('Failed to get users');
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Users is not an array');
  });

  // Error Monitoring
  await test('Get error logs', async () => {
    const response = await fetch(`${BASE_URL}/api/monitor/errors`);
    if (!response.ok) throw new Error('Failed to get error logs');
    const data = await response.json();
    if (!data.hasOwnProperty('totalErrors')) throw new Error('Error logs missing totalErrors');
  });

  // Send test message
  await test('Send test message', async () => {
    const response = await fetch(`${BASE_URL}/api/chat/global`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender_id: 'test-automation',
        sender_name: 'Test Automation',
        sender_role: 'TEACHER',
        content: 'Automated test message'
      })
    });
    if (!response.ok) throw new Error('Failed to send test message');
  });

  console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed`);
  
  if (failed > 0) {
    console.log('❌ Some tests failed');
    process.exit(1);
  } else {
    console.log('✅ All tests passed');
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(error => {
    console.error('❌ Test runner failed:', error);
    process.exit(1);
  });
}

export { runTests };
