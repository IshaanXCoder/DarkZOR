import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { CrossChainIntentService } from './services/intentService.js';
import Decimal from 'decimal.js';

// Load environment variables
dotenv.config({ path: './backend/env' });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());

// Initialize Intent Service
const intentService = new CrossChainIntentService({
  SOLVER_RELAY_URL: process.env.SOLVER_RELAY_URL || 'https://solver-relay-v2.chaindefuser.com/rpc',
  INTENTS_CONTRACT: process.env.INTENTS_CONTRACT || 'intents.testnet',
  NEAR_ACCOUNT_ID: process.env.NEAR_ACCOUNT_ID,
  NEAR_PRIVATE_KEY: process.env.NEAR_PRIVATE_KEY,
  NEAR_RPC_URL: process.env.NEAR_RPC_URL || 'https://rpc.testnet.near.org'
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'FHE Cross-Chain Backend',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Get supported tokens
app.get('/api/tokens', async (req, res) => {
  try {
    const tokens = await intentService.getSupportedTokens();
    res.json({
      success: true,
      tokens: tokens.map(token => ({
        id: token.defuse_asset_id,
        symbol: token.symbol,
        blockchain: token.blockchain,
        decimals: token.decimals,
        contractAddress: token.contract_address,
        minWithdrawAmount: token.min_withdraw_amount
      }))
    });
  } catch (error) {
    console.error('Failed to get tokens:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve supported tokens'
    });
  }
});

// Get swap quote
app.post('/api/quote', async (req, res) => {
  try {
    const { tokenIn, tokenOut, amountIn } = req.body;

    // Validate input
    if (!tokenIn || !tokenOut || !amountIn) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: tokenIn, tokenOut, amountIn'
      });
    }

    // Validate amount
    const amount = new Decimal(amountIn);
    if (amount.lte(0)) {
      return res.status(400).json({
        success: false,
        error: 'Amount must be greater than 0'
      });
    }

    console.log(`Getting quote: ${amount} ${tokenIn} -> ${tokenOut}`);

    // Check if this is a ZEC swap first
    console.log(`Checking ZEC swap for tokenIn: ${tokenIn}, tokenOut: ${tokenOut}`);
    const isZec = intentService.isZecSwap(tokenIn, tokenOut);
    console.log(`Is ZEC swap: ${isZec}`);
    
    if (isZec) {
      console.log('ZEC swap detected - using ZEC-specific quote');
      const zcashQuote = await intentService.getZecQuote(tokenIn, tokenOut, amount);
      
      if (zcashQuote.success) {
        return res.json({
          success: true,
          quote: zcashQuote.quote,
          mock: false,
          message: 'ZEC cross-chain quote'
        });
      } else {
        console.log('ZEC quote failed:', zcashQuote.error);
      }
    }

    // Check if we have NEAR credentials configured
    const hasNearCredentials = process.env.NEAR_ACCOUNT_ID && process.env.NEAR_PRIVATE_KEY;
    
    if (!hasNearCredentials) {
      return res.status(400).json({
        success: false,
        error: 'NEAR credentials not configured'
      });
    }

    console.log(`Using NEAR account: ${process.env.NEAR_ACCOUNT_ID}`);

    try {
      const quoteResult = await intentService.getSwapQuote(tokenIn, tokenOut, amount);

      if (!quoteResult.success) {
        return res.status(400).json({
          success: false,
          error: 'Failed to get quote from NEAR Intents'
        });
      }

      return res.json({
        success: true,
        quote: quoteResult.quote
      });
      
    } catch (error) {
      console.error('NEAR service error:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error while getting quote'
      });
    }

    const { quote } = quoteResult;

    res.json({
      success: true,
      quote: {
        tokenIn: quote.defuse_asset_identifier_in,
        tokenOut: quote.defuse_asset_identifier_out,
        amountIn: quote.amount_in,
        amountOut: quote.amount_out,
        quoteHash: quote.quote_hash,
        expirationTime: quote.expiration_time,
        estimatedGas: quote.estimated_gas || '0',
        priceImpact: quote.price_impact || '0'
      }
    });

  } catch (error) {
    console.error('Quote request failed:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get swap quote'
    });
  }
});

// Execute cross-chain swap
app.post('/api/swap', async (req, res) => {
  try {
    const { tokenIn, tokenOut, amountIn, minAmountOut, slippageTolerance } = req.body;

    // Validate input
    if (!tokenIn || !tokenOut || !amountIn) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: tokenIn, tokenOut, amountIn'
      });
    }

    // Validate amounts
    const inputAmount = new Decimal(amountIn);
    const minimumOutput = minAmountOut ? new Decimal(minAmountOut) : new Decimal(0);

    if (inputAmount.lte(0)) {
      return res.status(400).json({
        success: false,
        error: 'Input amount must be greater than 0'
      });
    }

    console.log(`Executing swap: ${inputAmount} ${tokenIn} -> ${tokenOut} (min: ${minimumOutput})`);

    const swapResult = await intentService.executeSwap(
      tokenIn,
      tokenOut,
      inputAmount,
      minimumOutput
    );

    if (!swapResult.success) {
      return res.status(400).json({
        success: false,
        error: swapResult.error
      });
    }

    res.json({
      success: true,
      swap: {
        intentHash: swapResult.intentHash,
        transactionHash: swapResult.transactionHash,
        quote: {
          tokenIn: swapResult.quote.defuse_asset_identifier_in,
          tokenOut: swapResult.quote.defuse_asset_identifier_out,
          amountIn: swapResult.quote.amount_in,
          amountOut: swapResult.quote.amount_out,
          expirationTime: swapResult.quote.expiration_time
        },
        settlement: swapResult.settlement
      }
    });

  } catch (error) {
    console.error('Swap execution failed:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to execute cross-chain swap'
    });
  }
});

// Get swap status
app.post('/api/swap-status', async (req, res) => {
  try {
    const { intentHash } = req.body;

    if (!intentHash) {
      return res.status(400).json({
        success: false,
        error: 'Missing intentHash parameter'
      });
    }

    console.log(`Checking status for intent: ${intentHash}`);

    const statusResult = await intentService.monitorIntentSettlement(intentHash, 5000); // 5 second timeout for status check

    res.json({
      success: true,
      status: statusResult
    });

  } catch (error) {
    console.error('Status check failed:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check swap status'
    });
  }
});

// Get chain information
app.get('/api/chains', (req, res) => {
  const supportedChains = [
    {
      id: 'near-testnet',
      name: 'NEAR Testnet',
      symbol: 'NEAR',
      rpcUrl: 'https://rpc.testnet.near.org',
      explorerUrl: 'https://testnet.nearblocks.io'
    },
    {
      id: 'eth-sepolia',
      name: 'Ethereum Sepolia',
      symbol: 'ETH',
      rpcUrl: 'https://sepolia.infura.io',
      explorerUrl: 'https://sepolia.etherscan.io'
    },
    {
      id: 'arb-sepolia',
      name: 'Arbitrum Sepolia',
      symbol: 'ARB',
      rpcUrl: 'https://sepolia-rollup.arbitrum.io/rpc',
      explorerUrl: 'https://sepolia.arbiscan.io'
    },
    {
      id: 'base-sepolia',
      name: 'Base Sepolia',
      symbol: 'BASE',
      rpcUrl: 'https://sepolia.base.org',
      explorerUrl: 'https://sepolia.basescan.org'
    },
    {
      id: 'btc-testnet',
      name: 'Bitcoin Testnet',
      symbol: 'BTC',
      rpcUrl: 'https://testnet.bitcoin.org',
      explorerUrl: 'https://blockstream.info/testnet'
    },
    {
      id: 'sol-devnet',
      name: 'Solana Devnet',
      symbol: 'SOL',
      rpcUrl: 'https://api.devnet.solana.com',
      explorerUrl: 'https://explorer.solana.com/?cluster=devnet'
    }
  ];

  res.json({
    success: true,
    chains: supportedChains
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 FHE Cross-Chain Backend running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔗 NEAR Account: ${process.env.NEAR_ACCOUNT_ID || 'Not configured'}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  
  if (!process.env.NEAR_ACCOUNT_ID || !process.env.NEAR_PRIVATE_KEY) {
    console.warn('⚠️  NEAR credentials not configured. Please set NEAR_ACCOUNT_ID and NEAR_PRIVATE_KEY in backend/env file');
  }
});

export default app;
