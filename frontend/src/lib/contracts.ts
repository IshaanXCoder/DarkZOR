import { defineChain } from "viem";

// Define local Anvil chain
export const AppChain = defineChain({
  id: 31337,
  name: 'Anvil',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: {
      http: ['http://127.0.0.1:8545'],
    },
  },
});

// Contract addresses (updated after deployment)
export const addresses = {
  wzec: "0x5FbDB2315678afecb367f032d93F642f64180aa3" as const,
  merc: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512" as const,
  ammPool: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0" as const,
  bridge: "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9" as const,
} as const;

// Simplified FHERC20 ABI
const fherc20Abi = [
  {
    "type": "function",
    "name": "name",
    "inputs": [],
    "outputs": [{"name": "", "type": "string"}],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "symbol",
    "inputs": [],
    "outputs": [{"name": "", "type": "string"}],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "decimals",
    "inputs": [],
    "outputs": [{"name": "", "type": "uint8"}],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "balanceOf",
    "inputs": [{"name": "account", "type": "address"}],
    "outputs": [{"name": "", "type": "uint256"}],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "encBalanceOf",
    "inputs": [{"name": "account", "type": "address"}],
    "outputs": [{"name": "", "type": "uint256"}],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "encTransfer",
    "inputs": [
      {"name": "to", "type": "address"},
      {"name": "encryptedValue", "type": "bytes32"}
    ],
    "outputs": [{"name": "transferred", "type": "uint256"}],
    "stateMutability": "nonpayable"
  }
] as const;

// AMM Pool ABI
const ammPoolAbi = [
  {
    "type": "function",
    "name": "addLiquidity",
    "inputs": [
      {"name": "encAmountA", "type": "bytes32"},
      {"name": "encAmountB", "type": "bytes32"},
      {"name": "minLpTokens", "type": "uint256"}
    ],
    "outputs": [{"name": "lpTokens", "type": "uint256"}],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "removeLiquidity",
    "inputs": [
      {"name": "encLpTokens", "type": "bytes32"},
      {"name": "minAmountA", "type": "uint256"},
      {"name": "minAmountB", "type": "uint256"}
    ],
    "outputs": [
      {"name": "amountA", "type": "uint256"},
      {"name": "amountB", "type": "uint256"}
    ],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "swap",
    "inputs": [
      {"name": "tokenIn", "type": "address"},
      {"name": "encAmountIn", "type": "bytes32"},
      {"name": "minAmountOut", "type": "uint256"}
    ],
    "outputs": [{"name": "amountOut", "type": "uint256"}],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "getReserves",
    "inputs": [],
    "outputs": [
      {"name": "reserveA", "type": "uint256"},
      {"name": "reserveB", "type": "uint256"}
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getAmountOut",
    "inputs": [
      {"name": "amountIn", "type": "uint256"},
      {"name": "tokenIn", "type": "address"}
    ],
    "outputs": [{"name": "amountOut", "type": "uint256"}],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "lpBalanceOf",
    "inputs": [{"name": "account", "type": "address"}],
    "outputs": [{"name": "", "type": "uint256"}],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "lpIndicatorBalanceOf",
    "inputs": [{"name": "account", "type": "address"}],
    "outputs": [{"name": "", "type": "uint256"}],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "tokenA",
    "inputs": [],
    "outputs": [{"name": "", "type": "address"}],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "tokenB",
    "inputs": [],
    "outputs": [{"name": "", "type": "address"}],
    "stateMutability": "view"
  }
] as const;

// Cross-Chain Bridge ABI
const crossChainBridgeAbi = [
  {
    "type": "function",
    "name": "createCrossChainIntent",
    "inputs": [
      {"name": "tokenIn", "type": "address"},
      {"name": "tokenOut", "type": "address"},
      {"name": "encAmountIn", "type": "bytes32"},
      {"name": "targetChain", "type": "uint256"},
      {"name": "deadline", "type": "uint256"}
    ],
    "outputs": [{"name": "intentHash", "type": "bytes32"}],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "lockTokensForIntent",
    "inputs": [
      {"name": "intentHash", "type": "bytes32"},
      {"name": "encAmountOut", "type": "bytes32"}
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "getIntent",
    "inputs": [{"name": "intentHash", "type": "bytes32"}],
    "outputs": [{
      "name": "intent",
      "type": "tuple",
      "components": [
        {"name": "user", "type": "address"},
        {"name": "tokenIn", "type": "address"},
        {"name": "tokenOut", "type": "address"},
        {"name": "encAmountIn", "type": "bytes32"},
        {"name": "encAmountOut", "type": "bytes32"},
        {"name": "sourceChain", "type": "uint256"},
        {"name": "targetChain", "type": "uint256"},
        {"name": "deadline", "type": "uint256"},
        {"name": "nonce", "type": "uint256"},
        {"name": "intentHash", "type": "bytes32"},
        {"name": "status", "type": "uint8"},
        {"name": "createdAt", "type": "uint256"}
      ]
    }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getIntentStatus",
    "inputs": [{"name": "intentHash", "type": "bytes32"}],
    "outputs": [{"name": "status", "type": "uint8"}],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "isTokenSupported",
    "inputs": [{"name": "token", "type": "address"}],
    "outputs": [{"name": "supported", "type": "bool"}],
    "stateMutability": "view"
  },
  {
    "type": "event",
    "name": "CrossChainIntentCreated",
    "inputs": [
      {"name": "intentHash", "type": "bytes32", "indexed": true},
      {"name": "user", "type": "address", "indexed": true},
      {"name": "tokenIn", "type": "address"},
      {"name": "tokenOut", "type": "address"},
      {"name": "encAmountIn", "type": "bytes32"},
      {"name": "sourceChain", "type": "uint256"},
      {"name": "targetChain", "type": "uint256"},
      {"name": "deadline", "type": "uint256"}
    ]
  }
] as const;

export const contracts = {
  wzec: {
    address: addresses.wzec,
    abi: fherc20Abi,
  },
  merc: {
    address: addresses.merc,
    abi: fherc20Abi,
  },
  ammPool: {
    address: addresses.ammPool,
    abi: ammPoolAbi,
  },
  bridge: {
    address: addresses.bridge,
    abi: crossChainBridgeAbi,
  },
} as const;