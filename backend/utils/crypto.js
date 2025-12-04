import crypto from 'crypto';
import base58 from 'base58';
import nacl from 'tweetnacl';
import { serialize } from 'borsh';

const ED25519_PREFIX = 'ed25519:';

/**
 * Generate a cryptographically secure nonce
 */
export function generateSecureNonce() {
  const randomBytes = crypto.randomBytes(32);
  return Buffer.from(randomBytes).toString('base64');
}

/**
 * Convert base64 string to Uint8Array
 */
export function base64ToUint8Array(base64String) {
  const binaryData = Buffer.from(base64String, 'base64');
  return Array.from(binaryData);
}

/**
 * Convert nonce to proper format for signing
 */
export function convertNonceFormat(value) {
  if (typeof value === 'string') {
    const nonceBytes = Buffer.from(value, 'utf-8');
    if (nonceBytes.length > 32) {
      throw new Error('Nonce length exceeds 32 bytes');
    }
    // Pad with zeros if needed
    const paddedNonce = Buffer.alloc(32);
    nonceBytes.copy(paddedNonce, 32 - nonceBytes.length);
    return paddedNonce;
  }
  
  if (Buffer.isBuffer(value)) {
    if (value.length > 32) {
      throw new Error('Nonce length exceeds 32 bytes');
    }
    const paddedNonce = Buffer.alloc(32);
    value.copy(paddedNonce, 32 - value.length);
    return paddedNonce;
  }
  
  if (Array.isArray(value)) {
    if (value.length !== 32) {
      throw new Error('Nonce array must be exactly 32 bytes');
    }
    return Buffer.from(value);
  }
  
  throw new Error('Invalid nonce format');
}

/**
 * Create signing key from NEAR private key
 */
export function createSigningKey(nearPrivateKey) {
  if (!nearPrivateKey.startsWith(ED25519_PREFIX)) {
    throw new Error('Private key must start with ed25519: prefix');
  }
  
  const privateKeyBase58 = nearPrivateKey.slice(ED25519_PREFIX.length);
  const privateKeyBytes = base58.decode(privateKeyBase58);
  
  if (privateKeyBytes.length !== 64) {
    throw new Error('Private key must be exactly 64 bytes');
  }
  
  const seed = privateKeyBytes.slice(0, 32);
  const keyPair = nacl.sign.keyPair.fromSeed(seed);
  
  return {
    secretKey: keyPair.secretKey,
    publicKey: keyPair.publicKey,
    publicKeyBase58: base58.encode(keyPair.publicKey)
  };
}

/**
 * Sign message with NEAR private key
 */
export function signMessage(message, nearPrivateKey) {
  const { secretKey, publicKey, publicKeyBase58 } = createSigningKey(nearPrivateKey);
  
  const messageBytes = Buffer.isBuffer(message) ? message : Buffer.from(message);
  const signature = nacl.sign.detached(messageBytes, secretKey);
  
  return {
    signature: Buffer.from(signature),
    signatureBase58: base58.encode(signature),
    publicKey: Buffer.from(publicKey),
    publicKeyBase58,
    fullPublicKey: ED25519_PREFIX + publicKeyBase58
  };
}

/**
 * Create payload for NEAR Intent signing
 */
export class IntentPayload {
  constructor(message, nonce, recipient, callbackUrl = null) {
    this.message = message;
    this.nonce = convertNonceFormat(nonce);
    this.recipient = recipient;
    this.callbackUrl = callbackUrl;
  }
}

/**
 * Serialize intent payload for signing
 */
export function serializeIntentPayload(intentMessage, recipient, nonce) {
  const payload = new IntentPayload(intentMessage, nonce, recipient, null);
  
  // Define schema for borsh serialization
  const schema = new Map([
    [IntentPayload, {
      kind: 'struct',
      fields: [
        ['message', 'string'],
        ['nonce', [32]], // Fixed 32-byte array
        ['recipient', 'string'],
        ['callbackUrl', { kind: 'option', type: 'string' }]
      ]
    }]
  ]);
  
  const serializedPayload = serialize(schema, payload);
  
  // Add NEP-413 prefix
  const baseInt = 2 ** 31 + 413;
  const baseIntBuffer = Buffer.alloc(4);
  baseIntBuffer.writeUInt32LE(baseInt, 0);
  
  const combinedData = Buffer.concat([baseIntBuffer, Buffer.from(serializedPayload)]);
  
  // Return SHA-256 hash for signing
  return crypto.createHash('sha256').update(combinedData).digest();
}

/**
 * Verify signature (for testing purposes)
 */
export function verifySignature(message, signature, publicKey) {
  try {
    return nacl.sign.detached.verify(
      Buffer.from(message),
      Buffer.from(signature),
      Buffer.from(publicKey)
    );
  } catch (error) {
    return false;
  }
}

