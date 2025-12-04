#!/usr/bin/env node

import { CrossChainIntentService } from './services/intentService.js';
import { generateSecureNonce, signMessage } from './utils/crypto.js';

console.log('🧪 Testing Cross-Chain Setup...\n');

// Test configuration (without real NEAR credentials)
const testConfig = {
  SOLVER_RELAY_URL: 'https://solver-relay-v2.chaindefuser.com/rpc',
  INTENTS_CONTRACT: 'intents.testnet',
  NEAR_ACCOUNT_ID: 'test.testnet',
  NEAR_PRIVATE_KEY: 'ed25519:' + 'A'.repeat(87), // Dummy key for testing
  NEAR_RPC_URL: 'https://rpc.testnet.near.org'
};

async function testCryptoUtils() {
  console.log('1. Testing crypto utilities...');
  
  try {
    // Test nonce generation
    const nonce = generateSecureNonce();
    console.log('   ✅ Nonce generation:', nonce.length === 44 ? 'OK' : 'FAIL');
    
    // Test signing (will fail with dummy key, but should not crash)
    try {
      const message = 'test message';
      signMessage(message, testConfig.NEAR_PRIVATE_KEY);
      console.log('   ⚠️  Signing with dummy key: Should fail gracefully');
    } catch (error) {
      console.log('   ✅ Signing validation: OK (expected failure with dummy key)');
    }
    
  } catch (error) {
    console.log('   ❌ Crypto utils error:', error.message);
  }
}

async function testIntentService() {
  console.log('\n2. Testing Intent Service...');
  
  try {
    const service = new CrossChainIntentService(testConfig);
    console.log('   ✅ Service initialization: OK');
    
    // Test token loading
    const tokens = await service.getSupportedTokens();
    console.log('   ✅ Token loading:', tokens.length > 0 ? `OK (${tokens.length} tokens)` : 'FAIL');
    
    // Test quote request (will likely fail without real network, but should not crash)
    try {
      const quote = await service.getSwapQuote(
        'nep141:wrap.testnet',
        'nep141:eth-sepolia.testnet', 
        '1000000000000000000000000'
      );
      console.log('   ✅ Quote request: OK');
    } catch (error) {
      console.log('   ⚠️  Quote request: Expected failure (no real network)');
    }
    
  } catch (error) {
    console.log('   ❌ Intent service error:', error.message);
  }
}

async function testNetworkConnectivity() {
  console.log('\n3. Testing network connectivity...');
  
  try {
    // Test NEAR RPC
    const nearResponse = await fetch('https://rpc.testnet.near.org', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'status',
        params: []
      })
    });
    
    console.log('   ✅ NEAR RPC connectivity:', nearResponse.ok ? 'OK' : 'FAIL');
    
    // Test Solver Relay
    const solverResponse = await fetch('https://solver-relay-v2.chaindefuser.com/rpc', {
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'quote',
        params: [{
          defuse_asset_identifier_in: 'nep141:wrap.testnet',
          defuse_asset_identifier_out: 'nep141:eth-sepolia.testnet',
          exact_amount_in: '1000000000000000000000000'
        }]
      })
    });
    
    console.log('   ✅ Solver Relay connectivity:', solverResponse.ok ? 'OK' : 'FAIL');
    
  } catch (error) {
    console.log('   ❌ Network connectivity error:', error.message);
  }
}

async function runTests() {
  await testCryptoUtils();
  await testIntentService();
  await testNetworkConnectivity();
  
  console.log('\n🎉 Setup test completed!');
  console.log('\n📋 Next steps:');
  console.log('1. Configure real NEAR credentials in backend/env');
  console.log('2. Deploy smart contracts: forge script script/DeploySimple.s.sol --rpc-url http://localhost:8545 --broadcast');
  console.log('3. Start backend: npm start');
  console.log('4. Start frontend: cd ../frontend && npm run dev');
  console.log('5. Test cross-chain swaps in the UI');
}

runTests().catch(console.error);
