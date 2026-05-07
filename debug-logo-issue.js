const axios = require('axios');

async function debugLogoIssue() {
  console.log('🔍 Debugging header logo issue...\n');
  
  try {
    // Test 1: Check if backend is running
    console.log('1. Testing backend connection...');
    const healthResponse = await axios.get('http://localhost:3000');
    console.log('✅ Backend is running:', healthResponse.data.message);
    
    // Test 2: Check system settings API
    console.log('\n2. Testing system settings API...');
    const settingsResponse = await axios.get('http://localhost:3000/api/v1/system-settings');
    console.log('✅ Settings API response:', settingsResponse.data);
    
    if (settingsResponse.data.success) {
      console.log('📋 Current header logo:', settingsResponse.data.data.header_logo);
    }
    
    // Test 3: Check if uploaded logo file exists
    const logoUrl = settingsResponse.data.data.header_logo;
    if (logoUrl && logoUrl.startsWith('/api/')) {
      console.log('\n3. Testing logo file access...');
      try {
        const logoResponse = await axios.get(`http://localhost:3000${logoUrl}`);
        console.log('✅ Logo file is accessible, size:', logoResponse.headers['content-length']);
      } catch (error) {
        console.log('❌ Logo file not accessible:', error.message);
      }
    }
    
  } catch (error) {
    console.error('❌ Debug failed:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n🚨 ISSUE FOUND: Backend server is not running!');
      console.log('💡 Solution: Start the backend server with: npm run backend:start');
    }
  }
}

debugLogoIssue();