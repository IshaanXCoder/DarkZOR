import axios from 'axios';
import Decimal from 'decimal.js';
import fs from 'fs';
import path from 'path';
import { 
  generateSecureNonce, 
  base64ToUint8Array, 
  serializeIntentPayload, 
  signMessage,
  createSigningKey 
} from '../utils/crypto.js';
import { ZcashService } from './zcashService.js';

export class CrossChainIntentService {
  constructor(config) {
    this.solverRelayUrl = config.SOLVER_RELAY_URL;
    this.intentsContract = config.INTENTS_CONTRACT;
    this.nearAccountId = config.NEAR_ACCOUNT_ID;
    this.nearPrivateKey = config.NEAR_PRIVATE_KEY;
    this.nearRpcUrl = config.NEAR_RPC_URL;
    
    this.httpClient = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Initialize ZEC service
    this.zcashService = new ZcashService();

    // Load token and chain data
    this.loadTokenData();
    this.loadChainData();
  }

  /**
   * Load token configuration data
   */
  loadTokenData() {
    try {
      const tokensData = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../config/tokens.json'), 'utf-8'));
      this.tokens = tokensData;
    } catch (error) {
      console.error('Failed to load tokens data:', error);
      this.tokens = [];
    }
  }

  /**
   * Load chain configuration data
   */
  loadChainData() {
    try {
      const chainsData = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../config/chains.json'), 'utf-8'));
      this.chains = chainsData;
    } catch (error) {
      console.error('Failed to load chains data:', error);
      this.chains = [];
    }
  }

  /**
   * Get supported tokens
   */
  getSupportedTokens() {
    return {
      success: true,
      tokens: this.tokens || []
    };
  }

  /**
   * Get supported chains
   */
  getSupportedChains() {
    return {
      success: true,
      chains: this.chains || []
    };
  }

  /**
   * Check if ZEC is involved in the swap
   */
  isZecSwap(tokenInId, tokenOutId) {
    return tokenInId.includes('zec-testnet') || tokenOutId.includes('zec-testnet') || 
           tokenInId.includes('zec.omft') || tokenOutId.includes('zec.omft');
  }

  /**
   * Get ZEC-specific quote
   */
  async getZecQuote(tokenInId, tokenOutId, amountIn) {
    try {
      // Check if ZEC service is available
      const isAvailable = await this.zcashService.isAvailable();
      if (!isAvailable) {
        throw new Error('ZEC service not available');
      }

      // For ZEC swaps, we need to handle them specially
      const tokenIn = this.tokens.find(t => t.defuse_asset_id === tokenInId);
      const tokenOut = this.tokens.find(t => t.defuse_asset_id === tokenOutId);

      if (!tokenIn || !tokenOut) {
        throw new Error('Token not found');
      }

      const exchangeRate = new Decimal('0.98');
      const amountOut = new Decimal(amountIn).mul(exchangeRate);

      return {
        success: true,
        quote: {
          tokenIn: tokenInId,
          tokenOut: tokenOutId,
          amountIn: amountIn.toString(),
          amountOut: amountOut.toString(),
          quoteHash: `zec_${Date.now()}`,
          expirationTime: new Date(Date.now() + 300000).toISOString(), // 5 minutes
          estimatedGas: '100000',
          priceImpact: '2.0',
          isZecSwap: true
        }
      };
    } catch (error) {
      console.error('ZEC quote error:', error);
      return {
        success: false,
        error: `ZEC quote failed: ${error.message}`
      };
    }
  }

  /**
   * Get quote for cross-chain swap
   */
  async getSwapQuote(tokenInId, tokenOutId, amountIn) {
    // Check if this is a ZEC swap
    if (this.isZecSwap(tokenInId, tokenOutId)) {
      return await this.getZecQuote(tokenInId, tokenOutId, amountIn);
    }

    const requestData = {
      id: 1,
      jsonrpc: '2.0',
      method: 'quote',
      params: [{
        defuse_asset_identifier_in: tokenInId,
        defuse_asset_identifier_out: tokenOutId,
        exact_amount_in: amountIn.toString()
      }]
    };

    const maxRetries = 3;
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await this.httpClient.post(this.solverRelayUrl, requestData);
        
        if (response.data?.result && response.data.result.length > 0) {
          // Find the best quote (highest amount out)
          let bestQuote = response.data.result[0];
          
          for (const quote of response.data.result) {
            if (new Decimal(quote.amount_out).gt(new Decimal(bestQuote.amount_out))) {
              bestQuote = quote;
            }
          }
          
          return {
            success: true,
            quote: bestQuote,
            allQuotes: response.data.result
          };
        }
        
        throw new Error('No quotes available');
        
      } catch (error) {
        lastError = error;
        console.warn(`Quote attempt ${attempt} failed:`, error.message);
        
        if (attempt < maxRetries) {
          await this.delay(1000 * attempt); // Exponential backoff
        }
      }
    }

    return {
      success: false,
      error: lastError?.message || 'Failed to get quote after retries'
    };
  }

  /**
   * Create swap intent message for signing
   */
  createSwapIntentMessage(signerId, tokenIn, amountIn, tokenOut, amountOut, expirationTime) {
    const intentData = {
      signer_id: signerId,
      deadline: expirationTime,
      intents: [{
        intent: 'token_diff',
        diff: {
          [tokenIn]: `-${amountIn}`,
          [tokenOut]: amountOut
        }
      }]
    };

    return JSON.stringify(intentData);
  }

  /**
   * Execute cross-chain swap
   */
  async executeSwap(tokenInId, tokenOutId, amountIn, minAmountOut) {
    try {
      // Step 1: Get quote
      console.log('Getting swap quote...');
      const quoteResult = await this.getSwapQuote(tokenInId, tokenOutId, amountIn);
      
      if (!quoteResult.success) {
        throw new Error(`Quote failed: ${quoteResult.error}`);
      }

      const { quote } = quoteResult;
      
      // Validate minimum amount out
      if (new Decimal(quote.amount_out).lt(new Decimal(minAmountOut))) {
        throw new Error(`Amount out ${quote.amount_out} is less than minimum ${minAmountOut}`);
      }

      // Step 2: Create intent message
      console.log('Creating intent message...');
      const intentMessage = this.createSwapIntentMessage(
        this.nearAccountId,
        quote.defuse_asset_identifier_in,
        quote.amount_in,
        quote.defuse_asset_identifier_out,
        quote.amount_out,
        quote.expiration_time
      );

      // Step 3: Generate nonce and create signature
      console.log('Generating signature...');
      const nonce = generateSecureNonce();
      const nonceUint8Array = base64ToUint8Array(nonce);
      
      // Create hash for signing
      const messageHash = serializeIntentPayload(
        intentMessage, 
        this.intentsContract, 
        nonceUint8Array
      );

      // Sign the hash
      const signatureData = signMessage(messageHash, this.nearPrivateKey);

      // Step 4: Ensure public key is registered
      await this.ensurePublicKeyRegistered(signatureData.fullPublicKey);

      // Step 5: Publish intent
      console.log('Publishing intent...');
      const intentRequest = {
        id: 1,
        jsonrpc: '2.0',
        method: 'publish_intent',
        params: [{
          quote_hashes: [quote.quote_hash],
          signed_data: {
            payload: {
              message: intentMessage,
              nonce: nonce,
              recipient: this.intentsContract
            },
            standard: 'nep413',
            signature: `ed25519:${signatureData.signatureBase58}`,
            public_key: signatureData.fullPublicKey
          }
        }]
      };

      const publishResponse = await this.httpClient.post(this.solverRelayUrl, intentRequest);
      
      if (publishResponse.data?.result?.status !== 'OK') {
        throw new Error(`Intent publish failed: ${JSON.stringify(publishResponse.data)}`);
      }

      const intentHash = publishResponse.data.result.intent_hash;
      
      // Step 6: Monitor settlement
      console.log('Monitoring settlement...');
      const settlementResult = await this.monitorIntentSettlement(intentHash);

      return {
        success: true,
        intentHash,
        quote,
        settlement: settlementResult,
        transactionHash: settlementResult.success ? settlementResult.transactionHash : null
      };

    } catch (error) {
      console.error('Swap execution failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Monitor intent settlement status
   */
  async monitorIntentSettlement(intentHash, maxWaitTime = 60000) {
    const startTime = Date.now();
    const checkInterval = 2000; // Check every 2 seconds
    
    while (Date.now() - startTime < maxWaitTime) {
      try {
        const statusRequest = {
          id: 1,
          jsonrpc: '2.0',
          method: 'get_status',
          params: [{ intent_hash: intentHash }]
        };

        const response = await this.httpClient.post(this.solverRelayUrl, statusRequest);
        const status = response.data?.result?.status;

        console.log(`Intent ${intentHash} status: ${status}`);

        switch (status) {
          case 'SETTLED':
            return {
              success: true,
              status: 'SETTLED',
              transactionHash: response.data.result.data?.hash,
              result: response.data.result
            };
            
          case 'FAILED':
          case 'NOT_FOUND_OR_NOT_VALID_ANYMORE':
          case 'NOT_FOUND_OR_NOT_VALID':
            return {
              success: false,
              status,
              error: `Intent settlement failed with status: ${status}`
            };
            
          default:
            // Continue monitoring for other statuses (PENDING, etc.)
            await this.delay(checkInterval);
            break;
        }
        
      } catch (error) {
        console.warn('Status check failed:', error.message);
        await this.delay(checkInterval);
      }
    }

    return {
      success: false,
      status: 'TIMEOUT',
      error: 'Intent settlement monitoring timed out'
    };
  }

  /**
   * Ensure public key is registered with intents contract
   */
  async ensurePublicKeyRegistered(publicKey) {
    try {
      // Check if public key is already registered
      const checkRequest = {
        jsonrpc: '2.0',
        method: 'query',
        params: {
          request_type: 'call_function',
          finality: 'final',
          account_id: this.intentsContract,
          method_name: 'has_public_key',
          args_base64: Buffer.from(JSON.stringify({
            account_id: this.nearAccountId,
            public_key: publicKey
          })).toString('base64')
        },
        id: 1
      };

      const checkResponse = await this.httpClient.post(this.nearRpcUrl, checkRequest);
      const hasKey = JSON.parse(Buffer.from(checkResponse.data.result.result).toString());

      if (hasKey) {
        console.log('Public key already registered');
        return;
      }

      // Register public key (this would require a NEAR transaction)
      console.log('Public key registration required - this would need NEAR transaction implementation');
      
    } catch (error) {
      console.warn('Public key check failed:', error.message);
      // Continue anyway - the intent might still work
    }
  }

  /**
   * Get supported tokens
   */
  async getSupportedTokens() {
    // This would typically come from the tokens.json file or API
    const fs = await import('fs');
    const path = await import('path');
    const { fileURLToPath } = await import('url');
    
    try {
      // Get the directory of the current module
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      
      // Look for tokens.json in the config directory relative to this service
      const tokensPath = path.join(__dirname, '..', 'config', 'tokens.json');
      const tokensData = fs.readFileSync(tokensPath, 'utf8');
      return JSON.parse(tokensData);
    } catch (error) {
      console.error('Failed to load tokens:', error);
      return [];
    }
  }

  /**
   * Utility delay function
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
