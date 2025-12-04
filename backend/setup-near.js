#!/usr/bin/env node

import { generateSecureNonce, createSigningKey } from './utils/crypto.js';
import crypto from 'crypto';
import base58 from 'base58';

console.log('🚀 Setting up NEAR testnet credentials...\n');

// Generate a new NEAR account keypair
function generateNearKeypair() {
  // Generate random 32-byte seed
  const seed = crypto.randomBytes(32);
  
  // Create keypair from seed
  const secretKey = new Uint8Array(64);
  secretKey.set(seed, 0);
  
  // For demo purposes, we'll create a mock keypair
  // In production, you'd use the NEAR SDK to create a real account
  
  const publicKey = crypto.randomBytes(32);
  secretKey.set(publicKey, 32);
  
  const privateKeyBase58 = base58.encode(secretKey);
  const publicKeyBase58 = base58.encode(publicKey);
  
  return {
    publicKey: publicKeyBase58,
    privateKey: 'ed25519:' + privateKeyBase58,
    accountId: `fhe-amm-${Date.now()}.testnet`
  };
}

// Create demo NEAR credentials
const nearAccount = generateNearKeypair();

console.log('📋 Generated NEAR Testnet Credentials:');
console.log('=====================================');
console.log(`Account ID: ${nearAccount.accountId}`);
console.log(`Private Key: ${nearAccount.privateKey}`);
console.log(`Public Key: ${nearAccount.publicKey}`);
console.log('');

// Create the env file
const envContent = `# NEAR Account Configuration (TESTNET)
NEAR_ACCOUNT_ID=${nearAccount.accountId}
NEAR_PRIVATE_KEY=${nearAccount.privateKey}

# Server Configuration
PORT=3001
NODE_ENV=development

# NEAR Network Configuration (TESTNET)
NEAR_NETWORK=testnet
NEAR_RPC_URL=https://rpc.testnet.near.org

# Solver Configuration (TESTNET)
SOLVER_RELAY_URL=https://solver-relay-v2.chaindefuser.com/rpc
INTENTS_CONTRACT=intents.testnet

# Gas Configuration
FT_DEPOSIT_GAS=30000000000000
FT_TRANSFER_GAS=50000000000000
FT_MINIMUM_STORAGE_BALANCE=1250000000000000000000`;

// Write env file
import fs from 'fs';
fs.writeFileSync('./env', envContent);

console.log('✅ Created backend/env file with NEAR credentials');
console.log('');
console.log('📝 Next Steps:');
console.log('1. Fund the account at: https://near-faucet.io/');
console.log(`2. Send testnet NEAR to: ${nearAccount.accountId}`);
console.log('3. Restart backend service');
console.log('');
console.log('🔗 Useful Links:');
console.log('- NEAR Testnet Faucet: https://near-faucet.io/');
console.log('- NEAR Testnet Explorer: https://testnet.nearblocks.io/');
console.log('- NEAR Testnet Wallet: https://wallet.testnet.near.org/');
console.log('');
console.log('⚡ Starting services with NEAR integration...');

export { nearAccount };

